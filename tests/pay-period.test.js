const fs=require("fs"),assert=require("assert");
let checks=0; const ok=(c,m)=>{assert(c,m);checks++;};
for(const dir of ["workhours-group","workhours-group-dev"]){
 const root=process.env.HOME+"/workspace/"+dir;
 const a=fs.readFileSync(root+"/auth.js","utf8");
 const c=fs.readFileSync(root+"/supabase-client.js","utf8");
 const sql=fs.readFileSync(root+"/supabase/pay-period.sql","utf8");
 // labels in 14 languages
 for(const lang of ["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"]){
   const m=a.match(new RegExp(lang+":\\{payPeriodTitle:\"([^\"]+)\""));
   ok(!!m,dir+" payPeriodTitle "+lang);
   ok(a.includes(lang+":{payPeriodTitle:")&&
      new RegExp(lang+":\\{[\\s\\S]{0,4000}?clockDaily:").test(a),
      dir+" clockDaily "+lang);
 }
 ok(a.includes('payPeriodTitle:"دوره پرداخت"'),dir+" fa title");
 ok(a.includes('payPeriodInheritBranch:"همان پیش‌فرض بخش"'),dir+" fa inherit branch");
 // org default lives in تعاریف, not تنظیمات
 ok(a.includes("payPeriodSettingsHtml(o)+workingHoursSettingsHtml(o)+overtimeExceptionHtml(o)+specialCommissionHtml(o)"),
    dir+" org fold in definitions");
 ok(a.includes('memberNestedFold("payPeriodFold",t("payPeriodTitle")'),
    dir+" labelled collapsible");
 // per-user biweekly anchor field gone from member financial form
 const payHtml=a.slice(a.indexOf("function memberPayHtml"),
   a.indexOf("function readMemberPay"));
 ok(!payHtml.includes('ps("anchor")'),dir+" anchor label gone");
 ok(!payHtml.includes('+"Anchor"'),dir+" anchor input gone");
 ok(payHtml.includes("payPeriodEditorHtml"),dir+" person editor present");
 ok(payHtml.includes("payPeriodInheritBranch"),dir+" person inherits branch");
 // report period bar has daily, بازه/همه unchanged
 ok(a.includes('["day","clockDaily"]'),dir+" daily period button");
 ok(a.includes('["range","clockRange"]')&&a.includes('["all","clockAll"]'),
    dir+" range/all kept");
 ok(a.includes('return {from:"2000-01-01",to:"9999-12-31"}'),
    dir+" all range unchanged");
 // client RPCs
 for(const x of ["set_org_pay_period","set_branch_pay_period",
   "set_member_pay_period","pay_periods"])
   ok(c.includes(x),dir+" rpc "+x);
 // SQL enforcement
 for(const x of ["add column if not exists pay_period jsonb",
   "'manager', 'assistant_manager', 'sales_manager', 'accountant'",
   "can_set_pay_period","can_set_pay_period_for",
   "guard_org_pay_period","guard_branch_pay_period",
   "guard_member_pay_settings","valid_pay_period",
   "not public.is_owner()"])
   ok(sql.includes(x),dir+" sql "+x);
 ok(sql.includes("caller.role = 'assistant_manager'")&&
    sql.includes("target.role = 'manager'"),
    dir+" sql deputy cannot manager");
 // behaviour: extract clock helpers + pay-period core
 const start=a.indexOf("function clockDateKey");
 const end=a.indexOf("function clockRange(o){");
 const code=a.slice(start,end);
 const branchRows=[
   {id:"b1",name:"Burlington",kind:"branch",
    pay_period:{type:"biweekly",anchor:"2026-12-01"}},
   {id:"b2",name:"Woodbridge",kind:"branch",pay_period:null}];
 const org={id:"o1",myRole:"manager",
   payroll_rules:{weekStart:1,
     payPeriod:{type:"monthly",anchor:"2026-12-15"}}};
 const sandbox={
   t:k=>k, lang:()=>"fa", esc:x=>String(x),
   choiceHtml:(id,opts,sel)=>'<input type="hidden" id="'+id+
     '" value="'+sel+'">',
   memberBranchIds:m=>(m&&Array.isArray(m.branch_ids)&&m.branch_ids.length)?m.branch_ids.slice():(m&&m.branch_id?[m.branch_id]:null),
   branchRows, orgMemberRows:[], reportPeople:[],
   activeOrg:()=>org, spaces:{owner:false},
   isOrgBlocked:()=>false,
   memberNestedFold:(id,title,body)=>body,
   branchLabel:b=>b.name, branchKindLabel:b=>b.kind||""
 };
 const names=Object.keys(sandbox);
 const fn=new Function(...names,code+
   ";return {normalizePayPeriod,orgPayPeriod,effectivePayPeriod,"+
   "inheritedPayPeriod,payPeriodRange,canSetPayPeriod,"+
   "canSetPayPeriodFor,payPeriodRowsSetter:(v)=>{payPeriodRows=v;}};")
   (...names.map(n=>sandbox[n]));
 const D=(y,m,d)=>new Date(y,m-1,d);
 // range math
 let r=fn.payPeriodRange({type:"daily"},0,D(2026,12,30));
 ok(r.from==="2026-12-30"&&r.to==="2026-12-30",dir+" daily");
 r=fn.payPeriodRange({type:"daily"},-1,D(2026,12,30));
 ok(r.from==="2026-12-29",dir+" daily prev");
 r=fn.payPeriodRange({type:"weekly",weekStart:1},0,D(2026,12,30));
 ok(r.from==="2026-12-28"&&r.to==="2027-01-03",dir+" weekly Monday");
 r=fn.payPeriodRange({type:"weekly",weekStart:6},0,D(2026,12,30));
 ok(r.from==="2026-12-26"&&r.to==="2027-01-01",dir+" weekly Saturday");
 r=fn.payPeriodRange({type:"biweekly",anchor:"2026-12-01"},0,D(2026,12,30));
 ok(r.from==="2026-12-29"&&r.to==="2027-01-11",dir+" biweekly anchor");
 r=fn.payPeriodRange({type:"biweekly",anchor:"2026-12-01"},-1,D(2026,12,30));
 ok(r.from==="2026-12-15"&&r.to==="2026-12-28",dir+" biweekly prev");
 r=fn.payPeriodRange({type:"monthly",anchor:"2026-12-15"},0,D(2026,12,30));
 ok(r.from==="2026-12-15"&&r.to==="2027-01-14",dir+" monthly anchor 15");
 r=fn.payPeriodRange({type:"monthly",anchor:"2026-12-15"},0,D(2026,12,10));
 ok(r.from==="2026-11-15"&&r.to==="2026-12-14",dir+" monthly before anchor day");
 r=fn.payPeriodRange({type:"monthly",anchor:"2026-01-31"},1,D(2026,1,31));
 ok(r.from==="2026-02-28"&&r.to==="2026-03-30",dir+" monthly short-month clamp");
 r=fn.payPeriodRange({type:"monthly",anchor:"2026-12-01"},0,D(2026,12,30));
 ok(r.from==="2026-12-01"&&r.to==="2026-12-31",dir+" monthly anchor 1st");
 // inheritance org -> branch -> person
 let eff=fn.effectivePayPeriod(org,{membership_id:"m1",branch_ids:["b2"]});
 ok(eff.source==="org"&&eff.setting.type==="monthly",
    dir+" branch inherits org");
 eff=fn.effectivePayPeriod(org,{membership_id:"m2",branch_ids:["b1"]});
 ok(eff.source==="branch"&&eff.setting.type==="biweekly",
    dir+" person inherits branch");
 eff=fn.effectivePayPeriod(org,{membership_id:"m3",branch_ids:["b1"],
   pay_settings:{payPeriod:{type:"daily"}}});
 ok(eff.source==="person"&&eff.setting.type==="daily",
    dir+" person override");
 eff=fn.effectivePayPeriod(org,{membership_id:"m4",
   branch_ids:["b1","b2"]});
 ok(eff.source==="org",dir+" multi-branch inherits org");
 // back to inherit: override removed
 eff=fn.effectivePayPeriod(org,{membership_id:"m3",branch_ids:["b1"],
   pay_settings:{}});
 ok(eff.source==="branch",dir+" back to inherit branch");
 // unset org default migrates from legacy weekStart
 ok(fn.orgPayPeriod({payroll_rules:{weekStart:6}}).weekStart===6,
    dir+" legacy weekStart default");
 ok(fn.orgPayPeriod({payroll_rules:{}}).type==="weekly",
    dir+" sensible default");
 ok(fn.normalizePayPeriod({type:"monthly",anchor:"2026-02-30"})===null,
    dir+" invalid anchor rejected");
 // permissions
 for(const role of ["manager","assistant_manager","sales_manager",
                     "accountant"]){
   org.myRole=role;
   ok(fn.canSetPayPeriod(org),dir+" can set "+role);
 }
 for(const role of ["store_manager","supervisor","employee","hr"]){
   org.myRole=role;
   ok(!fn.canSetPayPeriod(org),dir+" cannot set "+role);
 }
 org.myRole="assistant_manager";
 ok(!fn.canSetPayPeriodFor({role:"manager"}),
    dir+" deputy cannot manager person");
 ok(fn.canSetPayPeriodFor({role:"employee"}),
    dir+" deputy can employee person");
 org.myRole="accountant";
 ok(fn.canSetPayPeriodFor({role:"manager"}),
    dir+" accountant can manager person");
 sandbox.spaces.owner=true; org.myRole="manager";
 ok(!fn.canSetPayPeriod(org),dir+" program manager excluded");
 sandbox.spaces.owner=false;
}
console.log("pay-period: "+checks+" checks passed");

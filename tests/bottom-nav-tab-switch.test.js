const fs=require("fs"),assert=require("assert");
let checks=0; const ok=(c,m)=>{assert(c,m);checks++;};
for(const dir of ["workhours-group","workhours-group-dev"]){
 const root=process.env.HOME+"/workspace/"+dir;
 const a=fs.readFileSync(root+"/auth.js","utf8");
 const c=fs.readFileSync(root+"/supabase-client.js","utf8");
 // Root cause 5.56: memberBranchIds() returns null for a person
 // with no branches; memberBranchForPayPeriod read .length on it,
 // throwing in clockRange/report/definitions render and in
 // loadClockRows, which failed the whole load (error banner)
 // and left tab taps doing nothing.
 ok(a.includes("var ids=memberBranchIds(m||{})||[];"),
    dir+" null branch ids guarded");
 ok(a.includes("if(row)ids=memberBranchIds(row)||[];"),
    dir+" null row branch ids guarded");
 // Behaviour with the REAL memberBranchIds semantics (null).
 const start=a.indexOf("function clockDateKey");
 const end=a.indexOf("function clockRange(o){");
 const code=a.slice(start,end);
 const org={id:"o1",myRole:"manager",
   payroll_rules:{weekStart:1,
     payPeriod:{type:"monthly",anchor:"2026-12-15"}}};
 const sandbox={
   t:k=>k, lang:()=>"fa", esc:x=>String(x),
   choiceHtml:(id,opts,sel)=>'<input id="'+id+'" value="'+sel+'">',
   // real semantics: null when the person has no branches
   memberBranchIds:m=>{
     if(m&&Array.isArray(m.branch_ids)&&m.branch_ids.length)
       return m.branch_ids.slice();
     return m&&m.branch_id?[m.branch_id]:null; },
   branchRows:[{id:"b1",name:"Burlington",
     pay_period:{type:"biweekly",anchor:"2026-12-01"}}],
   orgMemberRows:[], reportPeople:[],
   activeOrg:()=>org, spaces:{owner:false},
   isOrgBlocked:()=>false,
   memberNestedFold:(id,title,body)=>body,
   branchLabel:b=>b.name, branchKindLabel:b=>b.kind||""
 };
 const names=Object.keys(sandbox);
 const fn=new Function(...names,code+
   ";return {effectivePayPeriod,inheritedPayPeriod};")
   (...names.map(n=>sandbox[n]));
 // manager self fallback person: branch_ids empty -> org default
 const self={membership_id:"m1",user_id:"u1",is_self:true,
   branch_ids:[],pay_settings:null};
 const eff=fn.effectivePayPeriod(org,self);
 ok(eff.setting.type==="monthly"&&eff.source==="org",
    dir+" no-branch person inherits org, no throw");
 const eff2=fn.effectivePayPeriod(org,{membership_id:"m2"});
 ok(eff2.setting.type==="monthly",
    dir+" bare person inherits org, no throw");
 const eff3=fn.effectivePayPeriod(org,
   {membership_id:"m3",branch_ids:["b1"]});
 ok(eff3.setting.type==="biweekly"&&eff3.source==="branch",
    dir+" single-branch person inherits branch");
 const effNull=fn.effectivePayPeriod(org,
   {membership_id:"m4",branch_ids:null,pay_settings:null});
 ok(effNull.setting.type==="monthly"&&effNull.source==="org",
    dir+" null branch_ids inherits org, no throw");
 const effNull2=fn.effectivePayPeriod(org,null);
 ok(effNull2.setting.type==="monthly",
    dir+" null person inherits org, no throw");
 const effNull3=fn.effectivePayPeriod(null,
   {membership_id:"m5",branch_ids:null});
 ok(effNull3.setting.type==="weekly",
    dir+" null org falls back weekly, no throw");
 // Delegated bottom nav: one host listener, immediate selected
 // marking, render errors caught; no per-button binding to lose.
 ok(a.includes('document.querySelectorAll("[data-org-tab]")'),
    dir+" nav delegation marks selected");
 ok(a.includes('b.classList.toggle("sel",on)'),
    dir+" selected class toggled immediately");
 ok(a.includes('console.error("tab render",tabId,e)'),
    dir+" tab render error logged");
 ok(!a.includes('querySelectorAll("[data-org-tab]"),function(btn){btn.onclick'),
    dir+" no fragile per-button nav binding");
 ok(a.includes('console.error("render", orgTab, e)'),
    dir+" render guard logs real error");
 // Optional loads degrade instead of failing the whole load.
 ok(a.includes('console.error("pay_periods load",e)'),
    dir+" pay_periods failure logged, not fatal");
 ok(a.includes('console.error("clock/report load",e)'),
    dir+" clock/report failure logged, not fatal");
 ok(a.includes('console.error("claim invitee links",e)'),
    dir+" claim failure logged, not fatal");
 // RPC/column names match applied SQL exactly.
 for(const x of ["/rest/v1/rpc/pay_periods",
   "/rest/v1/rpc/set_org_pay_period",
   "/rest/v1/rpc/set_branch_pay_period",
   "/rest/v1/rpc/set_member_pay_period",
   "{ p_org: orgId }","{ p_branch: branchId, p_period: period }",
   "{ p_membership: membershipId, p_period: period }"])
   ok(c.includes(x),dir+" client "+x);
 ok(a.includes("b.pay_period"),dir+" branches.pay_period read");
}
console.log("bottom-nav-tab-switch",checks,"checks passed");

"use strict";
process.env.TZ="America/Toronto";
const fs=require("fs");
let n=0;
function ok(c,m){n++;if(!c){console.error("FAIL",m);process.exit(1);}}
for(const [root,ver] of [["/home/hatch/workspace/workhours-group","5.89"],
  ["/home/hatch/workspace/workhours-group-dev","3.97"]]){
  const auth=fs.readFileSync(root+"/auth.js","utf8");
  ok(JSON.parse(fs.readFileSync(root+"/version.json","utf8")).version===ver,root+" version "+ver);
  ok(auth.includes("reportPeople"),root+" report people searched");
  ok(auth.includes("Math.ceil((d-anchor)/900000)"),root+" ceil interval");
  const helpers=auth.slice(auth.indexOf("var overtimeRows=[]"),
    auth.indexOf("function workingHoursEditorHtml"));
  function build(opts){
    const fn=new Function("lang","t","esc","choiceHtml","weekdayLabel",
      "clockParseKey","clockDateKey","activeOrg","branchRows","reportPeople",
      "memberRows","orgMemberRows","inviteMemberRows","manualClockTargets",
      "WGSupa","overtimeAllowedOf","__ot","__exc",
      helpers+";overtimeRows=__ot;overtimeExceptionRows=__exc;"+
      "return {calcClockTime,overtimeForRecord,roundedClockTime};");
    const org={id:"org1",payroll_rules:{clockRounding:opts.rounding||"free"},
      membership:{id:"m-self"}};
    const branches=[{id:"b1",timezone:null,clock_rounding:null,
      working_hours:{days:{"3":{start:"10:00",end:"20:00"}}}}];
    return fn(()=>"en",k=>k,s=>String(s),()=>"",d=>String(d),
      k=>{const a=String(k).split("-");return new Date(+a[0],+a[1]-1,+a[2]);},
      d=>d.toISOString().slice(0,10),()=>org,branches,
      opts.reportPeople||[],[],[],[],[],
      {user:()=>({id:opts.me||"manager"})},
      m=>{if(!m)return false;
        if(typeof m.overtime_allowed==="boolean")return m.overtime_allowed;
        const id=m.membership_id||m.id;
        const row=(opts.ot||[]).find(x=>x.membership_id===id);
        return !!(row&&row.overtime_allowed);},
      opts.ot||[],opts.exc||[]);
  }
  const fmt=x=>x.getHours()+":"+String(x.getMinutes()).padStart(2,"0");
  const rec={user_id:"elina",branch_id:"b1",record_date:"2026-12-30"};
  const people=[{user_id:"elina",membership_id:"m-elina"}];
  const ot=[{membership_id:"m-elina",overtime_allowed:true}];
  // Elina case, free: standing overtime via reportPeople+overtimeRows.
  let h=build({reportPeople:people,ot});
  ok(h.overtimeForRecord(rec)===true,root+" standing overtime found");
  ok(fmt(h.calcClockTime(rec,new Date(2026,11,30,11,54),true))==="11:54",root+" free in actual 11:54");
  ok(fmt(h.calcClockTime(rec,new Date(2026,11,30,20,18),false))==="20:18",root+" free out actual 20:18");
  ok(fmt(h.calcClockTime(rec,new Date(2026,11,30,9,54),true))==="9:54",root+" early with overtime actual");
  // Interval: ceil both ends (Davoud: 18 -> 30).
  h=build({reportPeople:people,ot,rounding:"interval15"});
  ok(fmt(h.calcClockTime(rec,new Date(2026,11,30,11,54),true))==="12:00",root+" interval in ceil 12:00");
  ok(fmt(h.calcClockTime(rec,new Date(2026,11,30,20,18),false))==="20:30",root+" interval out ceil 20:30");
  ok(fmt(h.calcClockTime(rec,new Date(2026,11,30,20,15),false))==="20:15",root+" exact mark stays");
  ok(fmt(h.calcClockTime(rec,new Date(2026,11,30,9,5),true))==="9:15",root+" 09:05 ceil 09:15");
  // Without overtime: clamp start/end (then ceil in interval).
  h=build({reportPeople:people,ot:[{membership_id:"m-elina",overtime_allowed:false}]});
  ok(h.overtimeForRecord(rec)===false,root+" no overtime");
  ok(fmt(h.calcClockTime(rec,new Date(2026,11,30,9,54),true))==="10:00",root+" early clamp start");
  ok(fmt(h.calcClockTime(rec,new Date(2026,11,30,20,18),false))==="20:00",root+" late clamp end");
  // Special-day exception, members scope.
  h=build({reportPeople:people,ot:[],
    exc:[{scope:"members",membership_ids:["m-elina"],
      starts_on:"2026-12-30",ends_on:"2026-12-30"}]});
  ok(h.overtimeForRecord(rec)===true,root+" special-day overtime");
  ok(fmt(h.calcClockTime(rec,new Date(2026,11,30,20,18),false))==="20:18",root+" special-day late actual");
  // Self view: no reportPeople, own membership + overtimeRows.
  h=build({me:"elina",ot:[{membership_id:"m-self",overtime_allowed:true}]});
  ok(h.overtimeForRecord(rec)===true,root+" self overtime found");
  ok(fmt(h.calcClockTime(rec,new Date(2026,11,30,20,18),false))==="20:18",root+" self late actual");
}
console.log("overtime-calc-588: "+n+" checks passed");

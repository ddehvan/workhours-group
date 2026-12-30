"use strict";
/* Davoud Dec 30, 2026: «ولی گیر کرده» — org pay-period save stuck
   on «در حال انجام…». The success message waited for the full
   loadOrgData reload, and no chain had a bounded wait. Now:
   «ذخیره شد» renders as soon as the RPC+verify finish, the save
   chain times out plainly at 20s, and a 30s watchdog replaces a
   hung busy note with a plain error under the button. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js");
const version=JSON.parse(read("version.json")).version;
let n=0;function ok(c,m){assert.ok(c,m);n++;}

/* Extract the real withTimeout and run the exact save chain shape
   with mocked RPC success, failure, and hang. */
const m=auth.match(/function withTimeout\(promise,ms\)\{[\s\S]*?\n  \}/);
ok(m,"withTimeout exists");
const withTimeout=eval("("+m[0]+")");
const period={type:"monthly",anchor:"2026-12-01"};
function orgSaveChain(rpc,verify){
  return withTimeout(rpc().then(()=>verify()),200);
}
(async()=>{
  /* success: resolves with the verified period */
  const saved=await orgSaveChain(
    ()=>Promise.resolve(null),
    ()=>Promise.resolve([{id:"org1",payroll_rules:{payPeriod:period}}]));
  ok(saved[0].payroll_rules.payPeriod.anchor==="2026-12-01",
    "mocked success resolves");
  /* failure: RPC rejection passes through at once */
  await assert.rejects(
    orgSaveChain(()=>Promise.reject(new Error("boom")),
      ()=>Promise.resolve([])),/boom/);
  n++;
  /* hang: never-resolving RPC rejects with ACTION_TIMEOUT */
  const t0=Date.now();
  await assert.rejects(
    orgSaveChain(()=>new Promise(()=>{}),()=>Promise.resolve([])),
    e=>e.code==="ACTION_TIMEOUT"&&e.timeout===true);
  n++; ok(Date.now()-t0<2000,"hang bounded, not forever");
  /* hang in verify step also bounded */
  await assert.rejects(
    orgSaveChain(()=>Promise.resolve(null),()=>new Promise(()=>{})),
    e=>e.code==="ACTION_TIMEOUT");
  n++;

  /* Wiring: org/branch/person saves use the bounded chain */
  ok(auth.includes("withTimeout(WGSupa.setOrgPayPeriod(o.id,period)"),
    "org save bounded");
  ok(auth.includes("withTimeout(WGSupa.setBranchPayPeriod(payPeriodBranchSel,period),20000)"),
    "branch save bounded");
  ok(auth.includes("withTimeout(WGSupa.setMemberPayPeriod(id,period),20000)"),
    "person save bounded");
  /* Success renders before the full reload (all three levels) */
  ok((auth.match(/msg=t\("payPeriodSaved"\);msgErr=false;\n        payPeriodPersonKey="";\n        (?:\/\* Show|render\(\);)/g)||[]).length>=2,
    "saved message renders before reload");
  ok(auth.includes("render();\n        return loadOrgData({preserveMsg:true})"),
    "reload after immediate render");
  /* Timeout error is plain, in all 14 languages */
  ok(auth.includes('if(e&&(e.code==="ACTION_TIMEOUT"||e.timeout))\n      return t("actionTimeout");'),
    "timeout maps to plain message");
  for(const lang of ["en","fa","tr","fr","az","es","ru","ar","pa",
    "hi","zh","it","tl","uk"])
    ok(new RegExp(lang+':\\{actionWorking:"[^"]*",actionSaved:"[^"]*",actionTimeout:"').test(auth),
      "actionTimeout "+lang);
  ok(auth.includes("از سرور پاسخی نیامد"),"fa timeout text");
  /* Generic watchdog: hung busy note becomes plain error */
  ok(auth.includes("if(actionFeedback===mine&&!msg)"),"watchdog guard");
  ok(auth.includes('msg=t("actionTimeout");msgErr=true;render();'),
    "watchdog plain error under button");
  ok(auth.includes("},30000);"),"watchdog bounded at 30s");
  ok(["5.60","3.68"].includes(version),"version: "+version);
  console.log("pay-period-save-timeout tests passed:",n);
})().catch(e=>{console.error(e);process.exit(1);});

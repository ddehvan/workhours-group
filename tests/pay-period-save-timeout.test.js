"use strict";
/* Davoud Dec 30, 2026: org pay-period save (ماهانه 01/12/2026)
   timed out with «از سرور پاسخی نیامد…» and the form reverted to
   weekly. Cause: the 20s cap wrapped a 4-request chain
   (checkAccount + RPC + reload-verify join). 5.61: RPC returns
   the saved period and is trusted at once (no verify join in the
   critical path), timeout retries the idempotent RPC once, then
   re-reads once — landed means success — and the editor draft
   (type/weekday/anchor) survives any failure. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js");
const client=read("supabase-client.js");
const version=JSON.parse(read("version.json")).version;
let n=0;function ok(c,m){assert.ok(c,m);n++;}

/* Extract the real helpers and run them with mocked RPCs. */
function extract(name){
  const m=auth.match(new RegExp(
    "function "+name+"\\([\\s\\S]*?\\n  \\}"));
  ok(m,name+" exists"); return m[0];
}
const clockValidKey=k=>/^\d{4}-\d{2}-\d{2}$/.test(k||"");
const normalizePayPeriod=eval("("+extract("normalizePayPeriod")+")");
const withTimeout=eval("("+extract("withTimeout")+")");
const payPeriodEqual=eval("("+extract("payPeriodEqual")+")");
const isPayPeriodTimeout=eval("("+extract("isPayPeriodTimeout")+")");
/* savePayPeriodRpc with a short cap for the test */
const saveSrc=extract("savePayPeriodRpc")
  .replace("withTimeout(call(),20000)","withTimeout(call(),120)");
const savePayPeriodRpc=eval("("+saveSrc+")");
global.window={console:{error(){}}};
const period={type:"monthly",anchor:"2026-12-01"};
const timeoutErr=()=>{const e=new Error("REQUEST_TIMEOUT");
  e.code="REQUEST_TIMEOUT";e.timeout=true;return e;};

(async()=>{
  /* success without any verify join: RPC return is trusted */
  let verifyCalls=0;
  const saved=await savePayPeriodRpc("set_org_pay_period",
    ()=>Promise.resolve(period),
    ()=>{verifyCalls++;return Promise.resolve(false);});
  ok(payPeriodEqual(saved,period),"saved period returned by RPC");
  ok(verifyCalls===0,"no reload-verify join on success path");

  /* timeout once, retry succeeds */
  let calls=0;
  const retried=await savePayPeriodRpc("set_org_pay_period",
    ()=>{calls++;return calls===1?
      Promise.reject(timeoutErr()):Promise.resolve(period);},
    ()=>Promise.resolve(false));
  ok(calls===2,"RPC retried exactly once on timeout");
  ok(payPeriodEqual(retried,period),"retry success resolves");

  /* timeout twice but the value landed: success, not error */
  calls=0;verifyCalls=0;
  const landed=await savePayPeriodRpc("set_org_pay_period",
    ()=>{calls++;return Promise.reject(timeoutErr());},
    ()=>{verifyCalls++;return Promise.resolve(true);});
  ok(calls===2&&verifyCalls===1,"re-read once after second timeout");
  ok(landed===null,"landed-after-timeout resolves as success");

  /* hang twice, not landed: plain timeout error, bounded */
  const t0=Date.now();
  await assert.rejects(savePayPeriodRpc("set_org_pay_period",
    ()=>new Promise(()=>{}),
    ()=>Promise.resolve(false)),
    e=>isPayPeriodTimeout(e));
  n++; ok(Date.now()-t0<3000,"hang bounded, not forever");

  /* non-timeout failure: no retry, passes through */
  calls=0;
  await assert.rejects(savePayPeriodRpc("set_org_pay_period",
    ()=>{calls++;return Promise.reject(new Error("not_allowed"));},
    ()=>Promise.resolve(true)),/not_allowed/);
  n++; ok(calls===1,"no retry on real failure");

  /* Wiring: all three levels use the shortened chain */
  for(const stage of ["set_org_pay_period","set_branch_pay_period",
      "set_member_pay_period"])
    ok(auth.includes('savePayPeriodRpc("'+stage+'"'),
      stage+" via savePayPeriodRpc");
  ok(!auth.includes("withTimeout(WGSupa.setOrgPayPeriod"),
    "org verify join removed from critical path");
  ok(auth.includes("clearPayPeriodDraft(draftKey)"),
    "draft cleared only on success");
  /* Draft preservation wiring for org/branch/person editors */
  for(const kind of ['payPeriodDraftKey("org",o.id)',
      'payPeriodDraftKey("branch",branch.id)',
      'payPeriodDraftKey("person",m.membership_id||m.id)'])
    ok(auth.includes(kind),"draft key "+kind);
  ok(auth.includes("capturePayPeriodDraft(\"orgPayPeriod\",draftKey)"),
    "org draft captured before save");
  ok(auth.includes("capturePayPeriodDraft(\"branchPayPeriod\",draftKey)"),
    "branch draft captured before save");
  ok(auth.includes(
    "capturePayPeriodDraft(\"financialEditPayPeriod\",draftKey)"),
    "person draft captured before save");
  ok(auth.includes("var draft=draftKey?payPeriodDrafts[draftKey]:null;"),
    "editor renders draft over saved value");
  /* Button text unchanged; busy/success/error under button */
  ok(auth.includes('msg=t("payPeriodSaved");msgErr=false;'),
    "saved message under button");
  ok(auth.includes("90000:30000"),
    "watchdog allows retry chain before erroring");
  /* Timeout error plain, all 14 languages */
  ok(auth.includes('if(e&&(e.code==="ACTION_TIMEOUT"||e.timeout))\n      return t("actionTimeout");'),
    "timeout maps to plain message");
  for(const lang of ["en","fa","tr","fr","az","es","ru","ar","pa",
    "hi","zh","it","tl","uk"])
    ok(new RegExp(lang+':\\{actionWorking:"[^"]*",actionSaved:"[^"]*",actionTimeout:"').test(auth),
      "actionTimeout "+lang);
  /* checkAccount/session legs cannot eat the save budget */
  ok(client.includes("function isPayPeriodRpc(path)"),
    "pay-period RPCs identified in client");
  ok(client.includes('raceStage(api.checkAccount(), 4000, "checkAccount", path)'),
    "checkAccount raced at 4s for pay-period save");
  ok(client.includes('"session-refresh", path)'),
    "session-refresh raced for pay-period save");
  ok(client.includes('"pay-period save stage slow:"'),
    "slow stage logged for DEV");
  ok(client.includes('"pay-period save stage failed:"'),
    "failed stage logged for DEV");
  ok(["5.61","3.69"].includes(version),"version: "+version);
  console.log("pay-period-save-timeout tests passed:",n);
})().catch(e=>{console.error(e);process.exit(1);});

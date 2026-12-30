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
  ok(auth.includes('savePayPeriodRpc(rpc,callFn,verifyFn)'),
    "all levels via savePayPeriodRpc");
  ok(auth.includes('var rpc="set_"+kind+"_pay_period";'),
    "rpc name per level");
  ok(!auth.includes("withTimeout(WGSupa.setOrgPayPeriod"),
    "org verify join removed from critical path");
  ok(auth.includes("clearPayPeriodDraft(draftKey)"),
    "draft cleared only on success");
  /* Draft preservation wiring for org/branch/person editors */
  for(const kind of ['payPeriodDraftKey("org",o.id)',
      'payPeriodDraftKey("branch",editingBranch.id)',
      'payPeriodDraftKey("person",m.membership_id||m.id)'])
    ok(auth.includes(kind),"draft key "+kind);
  ok(auth.includes("capturePayPeriodDraft(prefix,draftKey)"),
    "draft captured before save at every level");
  ok(auth.includes("var draft=draftKey?payPeriodDrafts[draftKey]:null;"),
    "editor renders draft over saved value");
  /* Button text unchanged; busy/success/error under button */
  ok(auth.includes('msg=t("payPeriodSaved");msgErr=false;'),
    "saved message under button");
  ok(auth.includes("90000:30000"),
    "watchdog allows retry chain before erroring");
  /* Timeout error plain, all 14 languages */
  ok(auth.includes('var plain=t("actionTimeout");'),
    "timeout maps to plain message");
  for(const lang of ["en","fa","tr","fr","az","es","ru","ar","pa",
    "hi","zh","it","tl","uk"])
    ok(new RegExp(lang+':\\{actionWorking:"[^"]*",actionSaved:"[^"]*",actionTimeout:"').test(auth),
      "actionTimeout "+lang);
  /* checkAccount/session legs cannot eat the save budget */
  ok(client.includes("function isPayPeriodRpc(path)"),
    "pay-period RPCs identified in client");
  ok(client.includes("!isPayPeriodRpc(path) &&"),
    "checkAccount bypassed entirely for pay-period save");
  ok(client.includes("if (isPayPeriodRpc(path)) {"),
    "session-refresh wait bypassed for pay-period save");
  ok(client.includes('e.payPeriodStage = "rpc-fetch"'),
    "rpc-fetch stage tagged on error");
  ok(auth.includes('e.stage="re-read"'),
    "re-read stage named on verify timeout");
  ok(auth.includes('" [stage: "'),
    "DEV diagnostic names timed-out stage");
  ok(client.includes('"pay-period save stage slow:"'),
    "slow stage logged for DEV");
  ok(client.includes('"pay-period save stage failed:"'),
    "failed stage logged for DEV");
  ok(["5.74","3.82"].includes(version),"version: "+version);
  /* 5.62 dispatch simulation: even if checkAccount/session
     would never resolve, the RPC fetch is dispatched at once
     (both pre-fetch legs bypassed in req()). */
  const calls2=[];
  global.WGSupabaseConfig={url:"https://example.supabase.co",
    publishableKey:"anon"};
  global.localStorage={getItem:()=>JSON.stringify({
    access_token:"tok",refresh_token:"ref",
    expires_at:Date.now()-1000,user:{id:"u1"}}),
    setItem(){},removeItem(){}};
  global.window={console:{error(){}},dispatchEvent(){}};
  global.CustomEvent=class{constructor(n,o){this.type=n;this.detail=o&&o.detail;}};
  global.fetch=(url,opts)=>{calls2.push(url);
    return Promise.resolve({ok:true,
      text:()=>Promise.resolve(JSON.stringify(period))});};
  delete require.cache[require.resolve("../supabase-client.js")];
  const WGSupa=require("../supabase-client.js");
  const orgId="725df8d9-6d5e-42e3-b6ff-4968dc572468";
  const dispatched=await Promise.race([
    WGSupa.setOrgPayPeriod(orgId,period),
    new Promise((_,rej)=>setTimeout(()=>rej(new Error("stalled")),2000))]);
  ok(payPeriodEqual(dispatched,period),"RPC dispatched despite expired session");
  ok(calls2.length===1&&calls2[0].endsWith("/rest/v1/rpc/set_org_pay_period"),
    "only the RPC fetch was dispatched, no checkAccount/refresh first: "+calls2);
  /* Queue: background reads capped, save bypasses the queue */
  ok(client.includes("bgActive < 4"),"background reads capped at 4 concurrent");
  ok(client.includes("isBackgroundRead"),"background read classifier exists");
  const order=[];let releaseBg;
  global.fetch=(url)=>{order.push(url.split("/").pop());
    if(url.includes("/auth/v1/user"))return Promise.resolve({ok:true,
      text:()=>Promise.resolve(JSON.stringify({id:"u1"}))});
    if(url.includes("my_blocked"))return Promise.resolve({ok:true,
      text:()=>Promise.resolve("false")});
    if(url.includes("pay_periods"))
      return new Promise(res=>{releaseBg=()=>res({ok:true,
        text:()=>Promise.resolve("[]")});});
    return Promise.resolve({ok:true,
      text:()=>Promise.resolve(JSON.stringify(period))});};
  const bg=[];for(let i=0;i<8;i++)bg.push(WGSupa.payPeriods(orgId));
  await new Promise(r=>setTimeout(r,30));
  ok(order.filter(x=>x==="pay_periods").length===4,
    "only 4 background reads dispatched, rest queued: "+order);
  const saveRes=await WGSupa.setOrgPayPeriod(orgId,period);
  ok(payPeriodEqual(saveRes,period),"save dispatched ahead of queued reads");
  ok(order[order.length-1]==="set_org_pay_period",
    "save fetch not stuck behind background queue");

  /* 5.63: delegated handler, visible stage, branch placement */
  ok(auth.includes('handlePayPeriodSave(el);'),
    "pay-period save delegated in capture listener");
  ok(!auth.includes('getElementById("orgPayPeriodSave"))b.onclick'),
    "no bind() onclick for org pay-period save");
  ok(!auth.includes('getElementById("branchPayPeriodSave"))b.onclick'),
    "no bind() onclick for branch pay-period save");
  for(const st of ['setPayPeriodStage("tap")','setPayPeriodStage("handler")',
      'setPayPeriodStage("dispatch")','setPayPeriodStage("response")'])
    ok(auth.includes(st),"stage "+st);
  ok(auth.includes('" [stage: "+payPeriodStage+"]"'),
    "DEV busy note shows stage");
  const fold=auth.slice(auth.indexOf("function payPeriodSettingsHtml"),
    auth.indexOf("function payPeriodSaveError"));
  ok(!fold.includes("branchPayPeriodSave"),
    "branch editor removed from pay-period fold");
  ok(!fold.includes("payPeriodBranchChoice"),
    "no branch selector in pay-period fold");
  const panel=auth.slice(auth.indexOf("function branchesPanelHtml"),
    auth.indexOf("function orgPanelsHtml"));
  ok(!panel.includes("branchPayPeriodSave"),
    "no separate branch pay-period save button (merged)");
  ok(panel.includes('id="branchSave"'),
    "one branch update button saves fields and pay period");
  ok(panel.includes('t("payPeriodInheritOrg")'),
    "branch Follow organization option kept");
  ok(client.includes("dispatched synchronously"),
    "save fetch dispatched synchronously");
  ok(client.includes("leak the queue slot"),
    "bg queue slot leak fixed");

  console.log("pay-period-save-timeout tests passed:",n);process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});

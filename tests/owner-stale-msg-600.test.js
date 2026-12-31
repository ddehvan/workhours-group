"use strict";const assert=require("assert"),fs=require("fs"),path=require("path");const auth=fs.readFileSync(path.join(__dirname,"..","auth.js"),"utf8");let n=0;const ok=(c,m)=>{assert.ok(c,m);n++};
ok(auth.includes("function ownerClockSetMsg(text,err)"),"owner msg helper");
ok(auth.includes("actionFeedback=null;msg=\"\";msgErr=false;"),"completion clears global feedback and stale timeout msg");
ok((auth.match(/ownerClockSetMsg\(oc\("saved"\),false\)/g)||[]).length===2,"save and delete success clear global");
ok(auth.includes('ownerClockSetMsg(oc("needIn"),true)'),"validation clears global");
ok((auth.match(/actionFeedback=null;render\(\);return;\}/g)||[]).length===2,"confirm reject clears busy feedback");
ok(!/ownerClock\.msg=oc\("saved"\)/.test(auth),"no direct saved assignment bypassing clear");
console.log("owner-stale-msg-600",n,"passed");

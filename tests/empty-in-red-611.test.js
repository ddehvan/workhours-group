const fs=require("fs");const auth=fs.readFileSync("auth.js","utf8");
const css=fs.readFileSync("styles.css","utf8");let n=0;
function ok(c,m){if(!c)throw new Error(m);n++;}
ok(auth.includes("function askAlertRed"),"red box helper");
ok(auth.includes('msgBox msgBoxRed'),"red box class");
ok(css.includes(".msgBoxRed{border-color:#c62828}"),"red border");
ok(css.includes(".keepPhotoNote{font-size:19px;font-weight:900;color:#c62828"),"big bold red photo note");
ok(auth.includes('class="keepPhotoNote"'),"photo note uses class in/out");
ok((auth.match(/askAlertRed\(oc\("needIn"\)/g)||[]).length>=2,"empty in red box owner+manager");
ok((auth.match(/askAlertRed\(oc\("deleteInBlocked"\)/g)||[]).length>=2,"delete in blocked owner+manager");
ok(auth.includes('kind==="in"&&delRec&&delRec.clock_out'),"blocked only when exit exists");
ok(auth.includes("inS.time=ownerClockTimeOf(rec.clock_in)"),"owner empty in keeps previous");
ok(auth.includes("outS.time=ownerClockTimeOf(rec.clock_out)"),"owner empty out keeps previous");
ok(auth.includes("tin=manualClockTime(editRec.clock_in,o)"),"manager empty in keeps previous");
ok(auth.includes("tout=manualClockTime(editRec.clock_out,o)"),"manager empty out keeps previous");
ok(!auth.includes('ownerClockSetMsg(oc("needIn"),true)'),"old inline needIn gone");
console.log("empty-in-red-611",n);

const fs=require("fs");const auth=fs.readFileSync("auth.js","utf8");let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
const extra=auth.slice(auth.indexOf("function ownerClockExtraHtml"),auth.indexOf("function ownerClockManualHtml"));
ok(extra.includes('side==="in"?"manualClockIn":"manualClockOut"'),"each time in its section");
ok(extra.includes('type="time"'),"time field in section");
ok(extra.indexOf('type="time"')<extra.indexOf('Lat'),"time above lat/lng");
const manual=auth.slice(auth.indexOf("function ownerClockManualHtml"),auth.indexOf("function ownerClockOrg"));
ok(!manual.includes("ownerClockOut"),"no clock-out at top of form");
ok(!manual.includes("ownerClockIn"),"no clock-in at top");
ok(manual.indexOf("branchHtml")<manual.indexOf("ownerClockDate"),"branch above date");
ok(manual.indexOf("ownerClockDate")<manual.indexOf('ownerClockExtraHtml("in"'),"date above entry section");
ok(manual.indexOf('ownerClockExtraHtml("in"')<manual.indexOf('ownerClockExtraHtml("out"'),"entry above exit");
ok((auth.match(/askConfirm\(oc\("emptyOut"\)\)/g)||[]).length===2,"empty-out warning both forms");
ok(auth.includes('if(!/^\\d{2}:\\d{2}$/.test(String(outS.time||"").trim())){'),"owner explicit empty check");
ok(auth.includes("if(!tout){actionFeedback=null;"),"manager explicit empty check");
console.log("out-time-section-609",n);

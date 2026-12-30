"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js");
let n=0;function ok(c,m){assert.ok(c,m);n++}
ok(auth.includes("var CLOCK_STAMP_STR={"),"stamp words map");
ok(auth.includes('tr:["Giriş","Çıkış","Konum"]'),"Turkish stamp words");
ok(auth.includes("var photoLang=sharedLanguageForClock(o,branchId);"),"stamp uses selected branch shared language");
ok(!auth.includes('t(isOut?"clockOut":"clockIn")'),"stamp not in app language");
ok(auth.includes("clockDateKey(when)"),"stamp date is punch date");
ok(auth.includes('words[2]+": "+loc'),"stamp location line");
ok(auth.includes("Number(gps.lat).toFixed(6)"),"stamp GPS coordinates");
ok(auth.includes('location_policy==="off"'),"location off respected");
ok(auth.includes("dualCameraBlob(o,branchId,isOut,when,pending.gpsPromise)"),"punch passes GPS to stamp");
ok(auth.includes("previous.gpsPromise"),"retake passes GPS to stamp");
ok(read("index.html").includes("Version 5.61"),"version");
ok(read("sw.js").includes("workhours-group-v395"),"cache");
console.log("photo-stamp-language tests passed:",n);

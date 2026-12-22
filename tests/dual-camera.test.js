"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js"),client=read("supabase-client.js");
let n=0;function ok(c,m){assert.ok(c,m);n++}
ok(read("index.html").includes("Version 3.32"),"version");
ok(read("sw.js").includes("workhours-group-v171"),"cache");
ok(auth.includes('Promise.allSettled([cameraStream("environment"),cameraStream("user")])'),
  "simultaneous rear and front attempt");
ok(auth.includes('captureOneCamera("environment",false)')&&
   auth.includes('captureOneCamera("user",true)'),
  "sequential fallback");
ok(auth.includes("var iw=Math.round(w*0.28)")&&
   auth.includes("var ix=w-iw-16,iy=h-ih-band-12"),
  "selfie small bottom-right above stamp");
ok(auth.includes('policy==="off"'),"manager photo policy off respected");
ok(auth.includes("dualCameraBlob(o,branchId,!!open,when).catch(function(){return null;})")&&
   auth.includes(".catch(function(){return null;})"),
  "camera/upload failure never blocks clock");
ok(auth.includes("clock_in_photo_path")&&auth.includes("clock_out_photo_path")&&
   auth.includes("return save(false)"),
  "separate photo paths with old-schema fallback");
ok(client.includes("uploadClockPhoto: function")&&
   client.includes("/storage/v1/object/clock-photos/"),
  "private clock photo upload");
console.log("dual-camera: "+n+" ok");

"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js"),client=read("supabase-client.js");
let n=0;function ok(c,m){assert.ok(c,m);n++}
ok(read("index.html").includes("Version 3.75"),"version");
ok(read("sw.js").includes("workhours-group-v214"),"cache");
ok(auth.includes('Promise.allSettled([cameraStream("environment"),cameraStream("user")])'),
  "simultaneous rear and front attempt");
ok(auth.includes('one("user",true)')&&auth.includes('one("environment",false)'),
  "sequential fallback for either camera");
ok(auth.includes("var iw=Math.round(w*0.28)")&&
   auth.includes("var ix=w-iw-16,iy=h-ih-band-12"),
  "selfie small bottom-right above stamp");
ok(auth.includes('policy==="off"'),"manager photo policy off respected");
ok(auth.includes("var capturePromise=dualCameraBlob(o,branchId,isOut,when,pending.gpsPromise)")&&
   auth.includes("showClockPhotoPreview(pending,blob)")&&
   auth.includes("attachClockPhoto(row.id"),
  "photo previewed before punch, attached after keep");
ok(auth.includes("clock_out_not_saved"),
  "empty clock-out update is an error, not success");
ok(client.includes("uploadClockPhoto: function")&&
   client.includes("/storage/v1/object/clock-photos/"),
  "private clock photo upload");
console.log("dual-camera: "+n+" ok");

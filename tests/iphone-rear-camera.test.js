"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js");let n=0;function ok(c,m){assert.ok(c,m);n++}
ok(read("index.html").includes("Version 4.55"),"version");
ok(read("sw.js").includes("workhours-group-v289"),"cache");
ok(auth.includes('openCameraStream({facingMode:{exact:facing}},facing)'),"exact facing first");
ok(auth.includes('actual!==facing')&&auth.includes('wrong camera facingMode'),"wrong-side track rejected");
ok(auth.includes('cameraStreamByLabel(facing)')&&auth.includes('deviceId:{exact:candidates[0].deviceId}'),"labelled device fallback");
ok(!auth.includes('Promise.allSettled([cameraStream("environment"),cameraStream("user")])'),"no simultaneous iOS streams");
ok(auth.indexOf('one("environment",false)')<auth.indexOf('one("user",true)'),"rear captured before selfie");
ok(auth.includes('video.readyState<2')&&auth.includes('video.currentTime'),"waits for real frame");
ok(auth.includes('var rear=pair[0],front=pair[1],main=rear||front'),"rear remains main photo");
console.log("iphone-rear-camera: "+n+" ok");

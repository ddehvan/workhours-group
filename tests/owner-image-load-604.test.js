const fs=require("fs");const auth=fs.readFileSync("auth.js","utf8");let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
ok(auth.includes("createImageBitmap"),"bitmap decode first");
ok(auth.includes("ownerClockKeepFile"),"bytes copied at selection");
ok(auth.includes("if(!res[0])return front"),"undecodable front uploads original, save not blocked");
ok(auth.includes(".heic,.heif"),"heic accepted");
console.log("owner-image-load-604",n);

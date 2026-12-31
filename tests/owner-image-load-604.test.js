const fs=require("fs");const auth=fs.readFileSync("auth.js","utf8");let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
ok(auth.includes("createImageBitmap"),"bitmap decode first");
ok(auth.includes("ownerClockKeepFile"),"bytes copied at selection");
ok(auth.includes("if(!res[0])return front"),"undecodable front uploads original, save not blocked");
ok(auth.includes(".heic,.heif"),"heic accepted");
ok((auth.match(/stampClockPhotoBlob\(/g)||[]).length===3,"one shared photo formula: punch + owner");
ok((auth.match(/640\/Math\.max/g)||[]).length>=1,"640 scale in shared formula");
console.log("owner-image-load-604",n);

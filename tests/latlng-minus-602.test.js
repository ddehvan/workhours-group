const fs=require("fs");const auth=fs.readFileSync("auth.js","utf8");let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
ok(auth.includes('p+\'Lat" type="text" inputmode="text"'),"lat keyboard allows minus");
ok(auth.includes('p+\'Lng" type="text" inputmode="text"'),"lng keyboard allows minus");
ok(!auth.includes('p+\'Lat" type="text" inputmode="decimal"'),"lat not decimal pad");
ok(!auth.includes('p+\'Lng" type="text" inputmode="decimal"'),"lng not decimal pad");
console.log("latlng-minus-602",n);

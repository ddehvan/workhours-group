const fs=require("fs");const auth=fs.readFileSync("auth.js","utf8");const sql=fs.readFileSync("supabase/owner-clock-branch-radius.sql","utf8");let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
ok(auth.includes("ownerClock.branches"),"map branch fallback owner branches");
ok(auth.includes("branch.radius_m"),"map passes radius");
ok(sql.includes("radius_m int"),"rpc returns radius");
ok(sql.includes("b.radius_m"),"rpc selects radius");
console.log("owner-map-radius-603",n);

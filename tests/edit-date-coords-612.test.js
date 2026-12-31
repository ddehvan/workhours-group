const fs=require("fs");const auth=fs.readFileSync("auth.js","utf8");let n=0;
function ok(c,m){if(!c)throw new Error(m);n++;}
ok(auth.includes("r.record_date||ownerClockDateOf(r.clock_out)"),"edit date from record_date");
ok(auth.includes("var inLat=r&&r.clock_in?"),"entry lat only with entry");
ok(auth.includes("var inLng=r&&r.clock_in?"),"entry lng only with entry");
ok(auth.includes("(!r.clock_out?r.lat:null)"),"shared lat not copied when exit exists");
ok(auth.includes('inS.lat===""&&rec.clock_in'),"save keeps entry lat only with entry");
ok(auth.includes('inS.lng===""&&rec.clock_in'),"save keeps entry lng only with entry");
ok(auth.includes("rec.record_date||ownerClockDateOf(rec.clock_out)"),"save date fallback record_date");
console.log("edit-date-coords-612",n);

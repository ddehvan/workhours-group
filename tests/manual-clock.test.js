const fs=require("fs"),path=require("path"),assert=require("assert");
const root=path.join(__dirname,"..");let n=0;
function ok(c,m){assert.ok(c,m);n++;}
for(const dir of ["workhours-group","workhours-group-dev"]){
 const auth=fs.readFileSync(path.join(root,"..",dir,"auth.js"),"utf8");
 const client=fs.readFileSync(path.join(root,"..",dir,"supabase-client.js"),"utf8");
 ok(auth.includes('hr:"HR / Human resources"'),dir+" HR label");
 ok(auth.includes('hr:"منابع انسانی"'),dir+" HR fa");
 ok(auth.includes('"accountant","hr","salesperson"'),dir+" HR invite role");
 ok(auth.includes("hr:6,salesperson:7"),dir+" HR rank");
 ok(auth.includes("hr:{can_invite:false"),dir+" HR perms");
 ok(auth.includes('["manager","assistant_manager","accountant","hr","store_manager"]'),dir+" manual roles");
 ok(auth.includes("p.edit_records||p.manage_members"),dir+" record access");
 ok(auth.includes("manualClockHtml(o)"),dir+" manual card");
 ok(auth.includes('hybridChoiceHtml("manualClockPerson"'),dir+" person choice");
 ok(auth.includes('id="manualClockIn"')&&auth.includes('id="manualClockOut"'),dir+" times");
 ok(client.includes("manualClockEmployees")&&client.includes("saveManualClock"),dir+" client rpc");
}
const sql=fs.readFileSync(path.join(root,"supabase/manual-clock.sql"),"utf8");
for(const role of ["manager","assistant_manager","accountant","hr","store_manager"])
 ok(sql.includes("'"+role+"'"),"server "+role);
ok(sql.includes("can_manual_clock"),"server permission");
ok(sql.includes("'edit_records'"),"server record access");
ok(sql.includes("manual_clock_employees"),"targets rpc");
ok(sql.includes("save_manual_clock"),"save rpc");
ok(sql.includes("manual boolean"),"manual flag");
ok(sql.includes("manual_clock_closed"),"closed month");
ok(sql.includes("membership_branches"),"branch scope");
ok(sql.includes("coalesce(old.manual,false)"),"guard manual");
ok(sql.includes("old.user_id <> auth.uid()"),"own punch not blocked");
ok(!sql.includes("--"),"comment-free SQL");
ok(sql.split("\n").every(x=>x.length<=38),"short SQL lines");
for(const f of ["schema.sql","setup.sql","clock-punch.sql"])
 ok(fs.readFileSync(path.join(root,"supabase",f),"utf8").includes("manual_clock_closed"),f+" canonical");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 3.31"),"normal version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v170"),"normal cache");
const dev=path.join(root,"..","workhours-group-dev");
ok(fs.readFileSync(path.join(dev,"index.html"),"utf8").includes("DEV 1.44"),"DEV version");
ok(fs.readFileSync(path.join(dev,"sw.js"),"utf8").includes("workhours-group-dev-v45"),"DEV cache");
console.log("manual-clock tests passed:",n);

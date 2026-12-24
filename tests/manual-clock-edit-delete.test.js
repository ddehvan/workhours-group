const fs=require("fs"),path=require("path"),assert=require("assert");
const root=path.join(__dirname,"..");let n=0;
function ok(c,m){assert.ok(c,m);n++;}
for(const dir of ["workhours-group","workhours-group-dev"]){
 const auth=fs.readFileSync(path.join(root,"..",dir,"auth.js"),"utf8");
 const client=fs.readFileSync(path.join(root,"..",dir,"supabase-client.js"),"utf8");
 ok(auth.includes("manualClockRows"),dir+" rows state");
 ok(auth.includes('data-edit-manual-clock'),dir+" edit button");
 ok(auth.includes('data-delete-manual-clock'),dir+" delete button");
 ok(auth.includes("editingManualClockId"),dir+" editing state");
 ok(auth.includes("manualClockDeleteConfirm"),dir+" delete confirm");
 ok(auth.includes("manualClockTime(editing.clock_in,o)"),dir+" edit in time");
 ok(auth.includes("manualClockTime(editing.clock_out,o)"),dir+" edit out time");
 ok(client.includes("listManualClock"),dir+" list rpc");
 ok(client.includes("updateManualClock"),dir+" update rpc");
 ok(client.includes("deleteManualClock"),dir+" delete rpc");
}
const sql=fs.readFileSync(path.join(root,"supabase/manual-clock-edit-delete.sql"),"utf8");
for(const x of ["list_manual_clock","update_manual_clock","delete_manual_clock",
 "can_manual_clock","manual_clock_closed","membership_branches",
 "target.org_id <>","old_row.record_date","type = 'shift'"])
 ok(sql.includes(x),"sql "+x);
ok(!sql.includes("--"),"comment-free SQL");
ok(sql.split("\n").every(x=>x.length<=38),"short SQL lines");
for(const f of ["manual-clock.sql","clock-punch.sql","schema.sql","setup.sql"])
 ok(fs.readFileSync(path.join(root,"supabase",f),"utf8").includes("delete_manual_clock"),f+" canonical");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 4.51"),"normal version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v285"),"normal cache");
const dev=path.join(root,"..","workhours-group-dev");
ok(fs.readFileSync(path.join(dev,"index.html"),"utf8").includes("DEV 2.63"),"DEV version");
ok(fs.readFileSync(path.join(dev,"sw.js"),"utf8").includes("workhours-group-dev-v157"),"DEV cache");
console.log("manual-clock-edit-delete tests passed:",n);

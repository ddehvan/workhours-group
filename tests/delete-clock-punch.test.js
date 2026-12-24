const fs=require("fs"),path=require("path"),assert=require("assert");
const root=path.join(__dirname,"..");let n=0;
function ok(c,m){assert.ok(c,m);n++;}
for(const dir of ["workhours-group","workhours-group-dev"]){
 const p=path.join(root,"..",dir);
 const auth=fs.readFileSync(path.join(p,"auth.js"),"utf8");
 const client=fs.readFileSync(path.join(p,"supabase-client.js"),"utf8");
 const css=fs.readFileSync(path.join(p,"styles.css"),"utf8");
 for(const x of ["PUNCH_DELETE_STR","deleteClockIn","deleteClockOut",
  "data-delete-clock-punch","deleteIn","deleteOut","deleteClockPunch",
  "clockPunchDelete"])
  ok(!auth.includes(x),dir+" no separate "+x);
 ok(!client.includes("delete_clock_punch"),dir+" no separate rpc");
 ok(!css.includes(".clockPunchDelete"),dir+" no separate css");
 ok(auth.split('data-delete-manual-clock="').length===2,
  dir+" one whole-record delete in card");
 ok(auth.includes('person.can_delete?\'<button class="smallBtn danger"'),
  dir+" delete permission gate");
 ok(auth.split('data-edit-manual-clock="').length===2,
  dir+" edit remains beside delete");
 ok(client.includes('"/rest/v1/rpc/delete_manual_clock"'),
  dir+" whole-record rpc");
}
for(const f of ["delete-clock-punch.sql","remove-delete-clock-punch.sql"]){
 const sql=fs.readFileSync(path.join(root,"supabase",f),"utf8");
 ok(sql.includes("drop function if exists"),f+" drops separate function");
 ok(sql.includes("public.delete_clock_punch("),f+" names separate function");
 ok(!sql.includes("create function"),f+" does not recreate it");
 ok(!sql.includes("--"),f+" comment-free SQL");
 ok(sql.split("\n").every(x=>x.length<=38),f+" short SQL lines");
}
for(const f of ["schema.sql","setup.sql","manual-clock-edit-delete.sql"]){
 const sql=fs.readFileSync(path.join(root,"supabase",f),"utf8");
 ok(!sql.includes("delete_clock_punch"),f+" no separate canonical");
 ok(sql.includes("delete_manual_clock"),f+" whole-record canonical");
}
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 4.51"),"normal version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v285"),"normal cache");
const dev=path.join(root,"..","workhours-group-dev");
ok(fs.readFileSync(path.join(dev,"index.html"),"utf8").includes("DEV 2.63"),"DEV version");
ok(fs.readFileSync(path.join(dev,"sw.js"),"utf8").includes("workhours-group-dev-v157"),"DEV cache");
console.log("delete-clock-record tests passed:",n);

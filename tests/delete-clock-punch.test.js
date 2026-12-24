const fs=require("fs"),path=require("path"),assert=require("assert");
const root=path.join(__dirname,"..");let n=0;
function ok(c,m){assert.ok(c,m);n++;}
for(const dir of ["workhours-group","workhours-group-dev"]){
 const p=path.join(root,"..",dir);
 const auth=fs.readFileSync(path.join(p,"auth.js"),"utf8");
 const client=fs.readFileSync(path.join(p,"supabase-client.js"),"utf8");
 const css=fs.readFileSync(path.join(p,"styles.css"),"utf8");
 for(const x of ["PUNCH_DELETE_STR","deleteClockIn","deleteClockOut",
  "data-delete-clock-punch","deleteIn","deleteOut","deleteClockPunch(x[0],x[1])"])
  ok(auth.includes(x),dir+" "+x);
 ok(!auth.includes('data-delete-manual-clock="'+'"+esc(r.id)'),dir+" no whole-record delete in card");
 ok(client.includes('"/rest/v1/rpc/delete_clock_punch"'),dir+" rpc");
 ok(css.includes(".clockPunchDelete"),dir+" css");
 for(const lang of ["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"])
  ok(auth.includes(lang+":{deleteClockIn:"),dir+" lang "+lang);
}
const sql=fs.readFileSync(path.join(root,"supabase/delete-clock-punch.sql"),"utf8");
for(const x of ["delete_clock_punch","p_side = 'in'","p_side = 'out'",
 "clock_in = null","clock_out = null","hours = null",
 "clock_in_photo_path = null","clock_out_photo_path = null",
 "can_manual_clock","manual_clock_closed","org_blocked",
 "delete from public.records","grant execute"])
 ok(sql.includes(x),"sql "+x);
ok(!sql.includes("--"),"comment-free SQL");
ok(sql.split("\n").every(x=>x.length<=38),"short SQL lines");
for(const f of ["schema.sql","setup.sql","manual-clock-edit-delete.sql"])
 ok(fs.readFileSync(path.join(root,"supabase",f),"utf8").includes("delete_clock_punch"),f+" canonical");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 4.50"),"normal version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v284"),"normal cache");
const dev=path.join(root,"..","workhours-group-dev");
ok(fs.readFileSync(path.join(dev,"index.html"),"utf8").includes("DEV 2.62"),"DEV version");
ok(fs.readFileSync(path.join(dev,"sw.js"),"utf8").includes("workhours-group-dev-v156"),"DEV cache");
console.log("delete-clock-punch tests passed:",n);

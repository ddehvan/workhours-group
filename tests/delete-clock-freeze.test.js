const fs=require("fs"),path=require("path"),assert=require("assert");
const root=path.join(__dirname,"..");let n=0;
function ok(c,m){assert.ok(c,m);n++;}
for(const dir of ["workhours-group","workhours-group-dev"]){
 const p=path.join(root,"..",dir);
 const client=fs.readFileSync(path.join(p,"supabase-client.js"),"utf8");
 const auth=fs.readFileSync(path.join(p,"auth.js"),"utf8");
 ok(client.includes("new AbortController()"),dir+" abort controller");
 ok(client.includes("ctrl.abort(); }, 15000)"),dir+" 15s timeout");
 ok(client.includes('err.code = "REQUEST_TIMEOUT"'),dir+" timeout error");
 ok(client.includes("signal: ctrl ? ctrl.signal"),dir+" fetch signal");
 ok(auth.includes("request_timeout"),dir+" friendly timeout");
 ok(auth.includes("manualClockBusy=false;msgSeq++;msg=friendly(e)"),dir+" busy reset on error");
}
const sql=fs.readFileSync(path.join(root,"..","workhours-group","supabase/delete-clock-punch.sql"),"utf8");
ok(sql.includes("drop function if exists"),"sql drops separate delete");
ok(!sql.includes("create function"),"sql does not recreate separate delete");
ok(!sql.includes("--"),"comment-free SQL");
ok(sql.split("\n").every(x=>x.length<=38),"short SQL lines");
console.log("delete-clock-freeze tests passed:",n);

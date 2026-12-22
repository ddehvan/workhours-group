const fs=require("fs"),path=require("path"),assert=require("assert");
const root=path.join(__dirname,"..");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
for(const dir of ["workhours-group","workhours-group-dev"]){
  const auth=fs.readFileSync(path.join(root,"..",dir,"auth.js"),"utf8");
  ok(auth.includes("ownPayReportHtml(o)"),dir+" report rendered");
  ok(auth.includes("payReportRows=(all[1]||[])"),dir+" own period records");
  ok(auth.includes("reportRecords(o.id,range.from,range.to,null,uid)"),dir+" own user only");
  ok(auth.includes("paySaleTax")&&auth.includes("paySaleCommission"),dir+" cash/card commission");
  ok(auth.includes("base+commission-deductions+additions"),dir+" net formula");
  ok(!/ownPayReportHtml[\s\S]{0,5000}(Excel|xlsx|csv|export)/i.test(auth),dir+" no Excel in own report");
}
const sql=read("supabase/own-pay-report.sql");
ok(sql.includes("m.user_id = auth.uid()"),"self pay settings readable");
ok(sql.includes("can_edit_financial_member(m.id)"),"financial editors preserved");
ok(!sql.includes("--"),"comment-free SQL");
ok(sql.split("\n").every(x=>x.length<=38),"short SQL lines");
for(const f of ["financial-settings-access.sql","schema.sql","setup.sql"])
  ok(read("supabase/"+f).includes("m.user_id = auth.uid()\nor public.\ncan_edit_financial_member(m.id)\nthen m.pay_settings"),f+" canonical own pay");
ok(read("index.html").includes("Version 3.59"),"normal version");
ok(read("sw.js").includes("workhours-group-v198"),"normal cache");
const dev=path.join(root,"..","workhours-group-dev");
ok(fs.readFileSync(path.join(dev,"index.html"),"utf8").includes("DEV 1.72"),"DEV version");
ok(fs.readFileSync(path.join(dev,"sw.js"),"utf8").includes("workhours-group-dev-v73"),"DEV cache");
console.log("own-pay-report tests passed:",n);

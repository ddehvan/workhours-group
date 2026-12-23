const fs=require("fs"),path=require("path"),assert=require("assert");
const root=path.join(__dirname,"..");let n=0;
function ok(c,m){assert.ok(c,m);n++;}
for(const dir of ["workhours-group","workhours-group-dev"]){
 const auth=fs.readFileSync(path.join(root,"..",dir,"auth.js"),"utf8");
 const client=fs.readFileSync(path.join(root,"..",dir,"supabase-client.js"),"utf8");
 ok(auth.includes("canManagePayItems(o)"),dir+" permission gate");
 ok(auth.includes('o.myRole==="manager"||o.myRole==="accountant"'),dir+" manager accountant");
 ok(auth.includes("p.edit_financial_settings||p.edit_records||p.manage_members"),dir+" permitted");
 ok(auth.includes("payItemsManageHtml(o)"),dir+" manage card");
 ok(!auth.includes('hybridChoiceHtml("payItemPerson"')&&auth.includes("selectedReportPerson(o).membership_id"),dir+" selected report person");
 ok(auth.includes('"deduction"')&&auth.includes('"addition"')&&!auth.includes('hybridChoiceHtml("payItemType"'),dir+" separate types");
 ok(auth.includes("data-edit-pay-item")&&auth.includes("data-delete-pay-item"),dir+" edit delete");
 ok(auth.includes("payItemOccurrences"),dir+" recurring report");
 ok(client.includes("payItemTargets")&&client.includes("listPayItems"),dir+" client lists");
 ok(client.includes("savePayItem")&&client.includes("deletePayItem"),dir+" client writes");
}
const sql=fs.readFileSync(path.join(root,"supabase/pay-items.sql"),"utf8");
ok(sql.includes("can_manage_pay_items"),"server permission");
ok(sql.includes("caller.role = 'manager'"),"manager server");
ok(sql.includes("caller.role = 'accountant'"),"accountant server");
ok(sql.includes("edit_financial_settings"),"permitted server");
ok(sql.includes("records_guard_pay_items"),"direct write guard");
ok(sql.includes("pay_item_targets"),"targets rpc");
ok(sql.includes("save_pay_item")&&sql.includes("delete_pay_item"),"write rpc");
ok(!sql.includes("--"),"comment-free SQL");
ok(sql.split("\n").every(x=>x.length<=38),"short SQL lines");
for(const f of ["schema.sql","setup.sql"])
 ok(fs.readFileSync(path.join(root,"supabase",f),"utf8").includes("records_guard_pay_items"),f+" canonical");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 3.98"),"normal version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v237"),"normal cache");
const dev=path.join(root,"..","workhours-group-dev");
ok(fs.readFileSync(path.join(dev,"index.html"),"utf8").includes("DEV 2.11"),"DEV version");
ok(fs.readFileSync(path.join(dev,"sw.js"),"utf8").includes("workhours-group-dev-v112"),"DEV cache");
console.log("pay-items tests passed:",n);

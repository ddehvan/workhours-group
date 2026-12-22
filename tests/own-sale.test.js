const fs=require("fs"),path=require("path"),assert=require("assert");
const root=path.join(__dirname,"..");let n=0;
function ok(c,m){assert.ok(c,m);n++;}
for(const dir of ["workhours-group","workhours-group-dev"]){
 const auth=fs.readFileSync(path.join(root,"..",dir,"auth.js"),"utf8");
 const client=fs.readFileSync(path.join(root,"..",dir,"supabase-client.js"),"utf8");
 ok(auth.includes("saleFormHtml(o)"),dir+" sale form");
 ok(auth.includes('id="saleDate"')&&auth.includes('id="saleInvoice"')&&auth.includes('id="saleAmount"'),dir+" fields");
 ok(auth.includes('value:"cash"')&&auth.includes('value:"card"'),dir+" cash card");
 ok(auth.includes("branchScopeRows()")&&auth.includes('"saleBranch"'),dir+" allowed branch");
 ok(auth.includes("data-edit-sale")&&auth.includes("data-delete-sale"),dir+" edit delete");
 ok(client.includes("updateOwnSale")&&client.includes("deleteOwnSale"),dir+" client own sale");
 ok(client.includes("&type=eq.sale"),dir+" sale only");
}
const sql=fs.readFileSync(path.join(root,"supabase/own-sale.sql"),"utf8");
ok(sql.includes("records_update_own_sale"),"update policy");
ok(sql.includes("records_delete_own_sale"),"delete policy");
ok(sql.includes("can_use_sale_branch"),"branch guard");
ok(sql.includes("sale month is closed"),"closed guard");
ok(!sql.includes("--"),"comment-free SQL");
ok(sql.split("\n").every(x=>x.length<=38),"short SQL lines");
for(const f of ["schema.sql","setup.sql"])
 ok(fs.readFileSync(path.join(root,"supabase",f),"utf8").includes("records_update_own_sale"),f+" canonical");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 3.66"),"normal version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v205"),"normal cache");
const dev=path.join(root,"..","workhours-group-dev");
ok(fs.readFileSync(path.join(dev,"index.html"),"utf8").includes("DEV 1.79"),"DEV version");
ok(fs.readFileSync(path.join(dev,"sw.js"),"utf8").includes("workhours-group-dev-v80"),"DEV cache");
console.log("own-sale tests passed:",n);

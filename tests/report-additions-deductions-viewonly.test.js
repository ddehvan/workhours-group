const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok((auth.match(/payItemsTitle:"[^"]+"/g)||[]).length===14,dir+' title in 14 languages');
 ok(auth.includes('payItemsTitle:"اضافات و کسورات"'),dir+' Persian title');
 ok(auth.includes('memberNestedFold("reportPayItemsFold",\n          t("payItemsTitle"),payItems)'),dir+' report title renamed');
 ok(!auth.includes('memberNestedFold("reportFinancialFold",\n          t("financialSettingsTitle"),payItems)'),dir+' report no longer مالی');
 ok(auth.includes('var payItems=payItemsManageHtml(o,true);'),dir+' report view only');
 ok(auth.includes('financialBody=payItemsManageHtml(o);'),dir+' definitions editable');
 ok(auth.includes("viewOnly?\"\":'<div class=\"saleActions\">'"),dir+' report no edit/delete buttons');
 const viewReturn=auth.indexOf('if(viewOnly)return');
 const form=auth.indexOf("var form='<label",viewReturn);
 ok(viewReturn>=0&&form>viewReturn,dir+' report returns before editable form');
 ok(auth.includes('data-save-pay-item'),dir+' definitions save remains');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 4.63'),'normal version');
ok(fs.readFileSync(path.join(root,'app.js'),'utf8').includes('ورژن 4.63'),'normal Persian version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v297'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 2.75'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v169'),'DEV cache');
console.log('report-additions-deductions-viewonly',n,'checks passed');

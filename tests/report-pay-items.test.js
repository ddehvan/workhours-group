const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const client=fs.readFileSync(path.join(dir,'supabase-client.js'),'utf8');
 ok(auth.includes('ownPayReportHtml(o)+payItemsManageHtml(o)+actions'),'report selected section');
 ok(!auth.includes('saleFormHtml(o)+payItemsManageHtml(o)'),'not on main');
 ok(auth.includes('id="reportPayItemsDetails"'),'collapsible');
 ok(auth.includes('reportPayItemsOpen=false'),'closed default/reset person');
 ok(auth.includes('r.membership_id===person.membership_id'),'selected rows only');
 ok(auth.includes('payItemTargets||[]).find'),'authorized target only');
 ok(auth.includes('value:"once"')&&auth.includes('value:"monthly"'),'one-time or monthly choice');
 ok(auth.includes('payItemOneTime')&&auth.includes('فقط یک‌بار'),'one-time label');
 ok(auth.includes('payItemRecurring')&&auth.includes('هر ماه تکرار شود'),'monthly label');
 ok(auth.includes('value==="monthly"'),'save recurring choice');
 ok(auth.includes('listReportPayItems(o.id,person.membership_id)'),'load selected person');
 ok(auth.includes('reportMoreHtml("payItems",shown,selectedRows.length)'),'show more');
 ok(client.includes('list_report_pay_items'),'client selected rpc');
}
const sql=fs.readFileSync(path.join(root,'supabase/report-pay-items.sql'),'utf8');
ok(sql.includes('list_report_pay_items'),'sql selected rpc');
ok(sql.includes('can_manage_pay_items(m.id)'),'sql authorized only');
ok(sql.includes('recurring boolean'),'sql recurring');
ok(!sql.includes('--'),'comment-free sql');
ok(sql.split('\n').every(x=>x.length<=38),'short sql lines');
for(const f of ['schema.sql','setup.sql','pay-items.sql'])
 ok(fs.readFileSync(path.join(root,'supabase',f),'utf8').includes('list_report_pay_items'),f+' canonical');
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.70'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v209'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.83'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v84'),'DEV cache');
console.log('report-pay-items',n,'checks passed');

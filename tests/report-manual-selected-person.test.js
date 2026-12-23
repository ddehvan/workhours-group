const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');let n=0;
function ok(c,m){assert.ok(c,m);n++;}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const c=fs.readFileSync(path.join(dir,'supabase-client.js'),'utf8');
 ok(a.includes('reportPersonId=el.value'),'captured report person element');
 ok(!a.includes('reportPersonId=b.value'),'no reused b closure');
 ok(a.includes('if(document.getElementById(id)!==input)return;'),'combo display cannot overwrite rerender');
 ok(a.includes('var person=reportMode?selectedPerson.membership_id:'),'save uses selected person');
 ok(a.includes('WGSupa.saveReportManualClock(person,branchId,date,tin,tout)'),'selected save RPC');
 ok(a.includes('WGSupa.updateReportManualClock(editingManualClockId,'),'selected update RPC');
 ok(a.includes('(!reportMode||r.membership_id===person.membership_id)'),'editing/list selected only');
 ok(a.includes('var targetId=reportMode?person.membership_id:'),'target selected only');
 ok(a.includes('reportHeading("h2",person.is_self?t("clockTable"):t("reportClockOf"),person.is_self?"":reportPersonName(o))'),'clock heading selected');
 ok(a.includes('reportHeading("h2",person.is_self?t("payReport"):t("reportPayOf"),person.is_self?"":reportPersonName(o))'),'pay heading selected');
 ok(a.includes('reportHeading("h3",person.is_self?t("paySales"):t("reportSalesOf"),person.is_self?"":reportPersonName(o))'),'sales heading selected');
 ok(c.includes('/rest/v1/rpc/save_report_manual_clock'),'client save endpoint');
 ok(c.includes('/rest/v1/rpc/update_report_manual_clock'),'client update endpoint');
}
const sql=fs.readFileSync(path.join(root,'supabase/report-manual-selected-person.sql'),'utf8');
ok(sql.includes('row_out.user_id <> target.user_id'),'SQL selected user guard');
ok(sql.includes('old_row.user_id <> target.user_id'),'SQL edit selected user guard');
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.78'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v217'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.91'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v92'),'DEV cache');
console.log('report-manual-selected-person',n,'checks passed');

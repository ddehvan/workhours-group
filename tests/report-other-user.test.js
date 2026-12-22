const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(c,m){assert.ok(c,m);n++;}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const c=fs.readFileSync(path.join(dir,'supabase-client.js'),'utf8');
 ok(a.includes('function canReportOthers(o)'),'authorized report');
 ok(a.includes('hybridChoiceHtml("reportPerson"'),'person selector');
 ok(a.includes('WGSupa.reportPersonRecords(person.membership_id'),'other records');
 ok(a.includes('saleFormHtml(o,true)+manualClockHtml(o,true)'),'report sale manual forms');
 ok(a.includes('data-edit-manual-clock')&&a.includes('data-delete-manual-clock'),'clock edit delete');
 ok(a.includes('WGSupa.saveReportSale')&&a.includes('WGSupa.deleteReportSale'),'other sale actions');
 ok(a.includes('person.pay_settings'),'target pay settings');
 ok(c.includes('/rest/v1/rpc/report_people'),'people rpc');
 ok(c.includes('/rest/v1/rpc/report_person_records'),'records rpc');
 ok(c.includes('/rest/v1/rpc/save_report_sale'),'save sale rpc');
 ok(c.includes('/rest/v1/rpc/delete_report_sale'),'delete sale rpc');
}
const sql=fs.readFileSync(path.join(root,'supabase/report-other-user.sql'),'utf8');
for(const x of ['can_report_view_member','can_report_manage_member','report_people','report_person_records','save_report_sale','delete_report_sale','can_report_view_member(m.id)'])
 ok(sql.includes(x),'sql '+x);
ok(!sql.includes('--'),'comment-free sql');
ok(sql.split('\n').every(x=>x.length<=60),'short sql lines');
for(const f of ['schema.sql','setup.sql','report-photo-view.sql'])
 ok(fs.readFileSync(path.join(root,'supabase',f),'utf8').includes('save_report_sale'),f+' canonical');
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.51'),'normal version');
ok(fs.readFileSync(path.join(root,'app.js'),'utf8').includes('ورژن 3.51'),'normal header');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v190'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.64'),'DEV version');
ok(fs.readFileSync(path.join(dev,'app.js'),'utf8').includes('DEV 1.64'),'DEV header');
ok(fs.readFileSync(path.join(dev,'auth.js'),'utf8').includes('[DEV 1.64 ERROR]'),'DEV diagnostic');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v65'),'DEV cache');
console.log('report-other-user',n,'checks passed');

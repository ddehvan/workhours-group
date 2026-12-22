const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');let n=0;
function ok(c,m){assert.ok(c,m);n++;}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(a.includes('rememberReportPerson(o,person)'),'remember selected on save');
 ok(a.includes('if(reportMode)reportPersonId=person;'),'stay selected after save');
 ok(a.includes('loadReportPeople().then(loadClockRows)'),'reload people then rows');
 ok(a.includes('catch(function(){/* keep selected person'),'transient load keeps person');
 ok(!a.includes('catch(function(){reportPeople=[];reportPersonId="";});'),'no reset to self on load error');
 ok(a.includes('function recordedByName(r)'),'recorder helper');
 ok(a.includes('t("manualRecordedBy")'),'recorder label shown');
 ok((a.match(/manualRecordedBy/g)||[]).length>=4,'recorder in table and manual list');
}
const sql=fs.readFileSync(path.join(root,'supabase/report-manual-recorded-by.sql'),'utf8');
ok(sql.includes('recorded_by uuid'),'recorded_by column');
ok(sql.includes('new.recorded_by := coalesce('),'actor trigger');
ok(sql.includes('recorded_by_name text'),'named recorder in list');
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.71'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v210'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.84'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v85'),'DEV cache');
console.log('report-manual-stay-recorded-by',n,'checks passed');

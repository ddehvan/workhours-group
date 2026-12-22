"use strict";
/* ورژن 3.14: پشتیبان‌گیری و برگرداندن پشتیبان عین برنامه‌ی قبلی.
   User herself restores her personal backup into personal/org space,
   preview+confirm+dedupe; backup creation same format/file name. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const R=require("../restore-backup.js");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
let n=0; const ok=(c,m)=>{assert.ok(c,m);n++;};

const backup={app:"workhours-payroll",version:3,exportedAt:"2026-12-20T00:00:00Z",data:{
 shifts:[{id:"s1",in:new Date(2026,11,1,9,0).getTime(),out:new Date(2026,11,1,17,30).getTime(),inLoc:{lat:43.8,lng:-79.4},inPhoto:"data:image/jpeg;base64,AAAA"}],
 sales:[{id:"sale1",date:"2026-12-02",invoice:"INV-1",amountTaxIncl:113,cash:false}],
 deductions:[{id:"d1",month:"2026-11",title:"Rent share",amount:100,recurring:true}],
 additions:[{id:"a1",month:"2026-12",title:"Bonus",amount:50,recurring:false}],
 settings:{hourlyRate:25}}};
const parsed=R.parseBackup(backup);
ok(parsed&&parsed.shifts.length===1,"parse wrapped backup");
ok(R.parseBackup({hello:1})===null,"reject non-backup");
ok(R.parseBackup(backup.data).sales.length===1,"parse old raw state");

const rows=R.toRows(parsed,{orgId:"org1",branchId:"br1"},"2026-12");
ok(rows.length===5,"recurring deduction expands Nov+Dec: "+rows.length);
const shift=rows.find(r=>r.type==="shift");
ok(shift.record_date==="2026-12-01"&&shift.hours===8.5&&shift.org_id==="org1"&&shift.branch_id==="br1","shift row");
ok(!JSON.stringify(rows).includes("base64"),"photos never restored");
ok(rows.every(r=>r.client_id.startsWith("restore:org1:")),"stable client ids per destination");
const rows2=R.toRows(parsed,{orgId:null,branchId:null},"2026-12");
ok(rows2[0].org_id===null&&rows2[0].client_id.includes("restore:personal:"),"personal destination");
const p=R.preview(rows);
ok(p.count===5&&p.from==="2026-11-01"&&p.to==="2026-12-02","preview count/range");
ok(R.dedupeKey(shift)===R.dedupeKey({...shift,client_id:"other"}),"dedupe same date/time");

/* Backup creation: same format + file name as previous app, round-trips. */
ok(R.backupFileName(new Date(2026,11,20,19,47),"2.45")==="workhours-backup-2026-12-20-1947-v2.45.json","backup file name");
const made=R.makeBackup(rows,"2026-12-20T00:00:00Z");
ok(made.app==="workhours-payroll"&&made.version===3,"backup format marker");
const again=R.parseBackup(made);
ok(again.shifts.length===1&&again.sales.length===1&&again.deductions.length===2&&again.additions.length===1,"backup round-trip");

/* All 14 languages, same keys. */
const langs=["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"];
ok(Object.keys(R.STR).length===14,"14 languages");
const keys=Object.keys(R.STR.en);
langs.forEach(l=>{ok(R.STR[l],l);keys.forEach(k=>ok(R.STR[l][k],l+"."+k));});
ok(R.STR.fa.backupBtn==="گرفتن پشتیبان"&&R.STR.fa.importBtn==="برگرداندن پشتیبان"&&R.STR.fa.backupTitle==="پشتیبان‌گیری","FA labels like previous app");
ok(R.STR.fa.backupHint.includes("عکس‌ها در فایل پشتیبان نیستند"),"photos note FA");

/* Form exactly like previous app + wiring. */
const auth=read("auth.js"),index=read("index.html"),sw=read("sw.js"),css=read("styles.css"),client=read("supabase-client.js");
['id="backupCard"','id="backupTitle"','id="backupHint"','class="btn" id="backupBtn"',
 'class="btn alt" id="importBtn"','id="emailBackupTick"','id="emailBackupBox"',
 'id="backupEmail"','class="btn alt" id="emailBackupBtn"','id="backupStatus"',
 'id="importFile"','id="lastBackupLabel"','hybridChoiceHtml("backupDest"','id="restoreConfirmBtn"']
 .forEach(s=>ok(auth.includes(s),"form "+s));
ok(css.includes(".btn.alt{background:#fff;color:#0b5560;border:2px solid #0e7c86}"),"btn style copied");
ok(css.includes(".backupStatus.ok{display:block;background:#d9f6e8"),"status style copied");
ok(client.includes("on_conflict=client_id")&&client.includes("resolution=ignore-duplicates"),"server dedupe");
ok(auth.includes("WGRestore.dedupeKey"),"client dedupe");
ok(index.includes("restore-backup.js")&&index.includes("Version 3.67"),"index 2.68");
ok(sw.includes("workhours-group-v206")&&sw.includes("restore-backup.js"),"cache v107");
console.log("restore-backup.test.js: "+n+" passed");

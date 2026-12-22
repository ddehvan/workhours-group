const fs=require('fs'),assert=require('assert');
const s=fs.readFileSync(__dirname+'/../auth.js','utf8');
assert(s.includes('clockTableRows.filter(function(r){return !person.user_id||!r.user_id||r.user_id===person.user_id;}'));
assert(s.includes('(payReportRows||[]).filter(function(r){return !person.user_id||!r.user_id||r.user_id===person.user_id;}'));
assert(s.includes('clockTableRows=[];payReportRows=[];clockPhotoUrls={};clockPhotoBusy={};clockPhotoFailed={};render();'));
assert(s.includes('r.membership_id===person.membership_id'));
console.log('report-person-filter ok');

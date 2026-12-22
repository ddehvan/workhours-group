const fs=require('fs'),assert=require('assert');
const auth=fs.readFileSync('auth.js','utf8');
assert.ok(!auth.includes('payItemsManageHtml(o)+manualClockHtml(o)'),'manual not on main');
assert.ok(auth.includes('manualClockHtml(o,true)'),'manual in report');
assert.ok(auth.includes('saleFormHtml(o)+payItemsManageHtml(o)'),'own sale stays main');
assert.ok(auth.includes('clockPunchBtn'),'own clock stays main');
assert.ok(fs.readFileSync('index.html','utf8').includes('Version 3.52'),'version');
console.log('ok');

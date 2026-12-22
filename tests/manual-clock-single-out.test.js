const fs=require('fs'),assert=require('assert');
const auth=fs.readFileSync('auth.js','utf8');
assert.strictEqual(auth.split('manualClockOut\" type').length-1,1,'one clock-out field');
assert.strictEqual(auth.split('manualClockIn\" type').length-1,1,'one clock-in field');
assert.ok(fs.readFileSync('index.html','utf8').includes('Version 3.56'),'version');
console.log('ok');

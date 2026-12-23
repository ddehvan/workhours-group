const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const auth=fs.readFileSync(path.join(root,'auth.js'),'utf8');
let n=0;function ok(c,m){n++;if(!c)throw new Error(m)}
ok(auth.includes('function clockMapHtml'),'map helper');
ok(auth.includes('google.com/maps/search'),'maps url');
ok(auth.includes('r.clock_in_lat')&&auth.includes('r.clock_out_lat'),'report in/out coords');
ok(auth.includes('editing.clock_in_lat')&&auth.includes('editing.clock_out_lat'),'edit in/out coords');
ok(auth.includes('مشاهده روی نقشه'),'fa label');
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 4.42'),'version');
console.log('clock-map',n,'ok');

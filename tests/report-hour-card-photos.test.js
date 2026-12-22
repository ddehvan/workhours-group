const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 ok(a.includes('preloadClockPhotos(clockTableRows)'),'signed photo URLs load automatically');
 ok(a.includes('clockPunchHtml(t("clockIn")')&&a.includes('clockPunchHtml(t("clockOut")'),'in and out punches in one card');
 ok(a.includes('<figure class="clockPunchPhoto"><img'),'photo image direct in card');
 ok(!a.includes('data-clock-photo')&&!a.includes('viewClockPhoto'),'no view-photo button or handler');
 ok(css.includes('.clockRecordPunches{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)'),'in/out side by side');
 ok(css.includes('.clockPunchPhoto img{display:block;width:100%'),'photo fills its half');
 ok(!css.includes('.clockRecordFoot'),'old messy footer removed');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.63'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v202'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.76'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v77'),'DEV cache');
console.log('report-hour-card-photos',n,'checks passed');

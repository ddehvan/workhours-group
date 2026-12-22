const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const c=fs.readFileSync(path.join(dir,'supabase-client.js'),'utf8');
 ok(a.includes('tabs.push(["clock",t("clockTab")],["report",t("reportTab")])'),'main then report');
 ok(a.indexOf('tabs.push(settings,backup,["user",t("userTab")])')>a.indexOf('["report",t("reportTab")]'),'user last');
 ok(a.includes('function reportHtml(o)')&&a.includes('reportPersonHtml(o)+clockTableHtml(o)'),'reports together');
 ok(!a.includes('manualClockHtml(o)+clockTableHtml(o)'),'reports off main');
 ok(a.includes('orgTab==="report"&&o&&canClock()'),'report panel');
 ok(a.includes('clock_in_photo_path')&&a.includes('clock_out_photo_path')&&a.includes('preloadClockPhotos')&&!a.includes('data-clock-photo'),'photos shown directly, no button');
 ok(c.includes('/storage/v1/object/sign/clock-photos/')&&c.includes('expiresIn: 3600'),'signed photo url');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.63'),'normal version');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.76'),'DEV version');
ok(fs.readFileSync(path.join(root,'supabase/report-photo-view.sql'),'utf8').includes('clock_photos_read'),'photo read sql');
console.log('report-tab',n,'checks passed');

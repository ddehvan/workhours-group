const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){assert.ok(v,m);n++}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const start=auth.indexOf('function accessPersonHtml');
 const end=auth.indexOf('function accessHtml',start);
 const body=auth.slice(start,end);
 ok(body.includes('t("userPermsTitle")'),'user permissions heading');
 ok(body.includes('photoPolicyHtml(m,"accessPhotoPolicyTick")'),'photo control present');
 ok(body.includes('locationPolicyHtml(m,"accessLocationPolicyTick")'),'location control present');
 ok(!body.includes("'<h3>'+esc(ps(\"photoOnPunch\"))+'</h3>'"),'photo is not a separate heading');
 ok(!body.includes("'<h3>'+esc(ps(\"locationOnPunch\"))+'</h3>'"),'location is not a separate heading');
 ok(body.indexOf('accessPhotoPolicyTick')>body.indexOf('userPermsTitle'),'photo follows user permissions heading');
 ok(body.indexOf('accessLocationPolicyTick')>body.indexOf('accessPhotoPolicyTick'),'location follows photo inside same fold');
 const fin=body.indexOf('financialSettingsTitle');
 ok(fin<0||body.indexOf('accessLocationPolicyTick')<fin,'photo/location before financial heading, so fold gathering keeps them inside user permissions');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.75'),'normal version');
ok(fs.readFileSync(path.join(root,'app.js'),'utf8').includes('ورژن 3.75'),'normal Persian version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v214'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.88'),'DEV version');
ok(fs.readFileSync(path.join(dev,'app.js'),'utf8').includes('DEV 1.88'),'DEV app version');
ok(fs.readFileSync(path.join(dev,'auth.js'),'utf8').includes('[DEV 1.88 ERROR]'),'DEV diagnostic version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v89'),'DEV cache');
console.log('access-photo-location-fold: '+n+' checks passed');

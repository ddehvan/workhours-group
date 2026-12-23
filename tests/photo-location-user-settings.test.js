const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){assert.ok(v,m);n++}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(!auth.includes('accessPhotoPolicyTick'),'photo tick not in access');
 ok(!auth.includes('accessLocationPolicyTick'),'location tick not in access');
 const s=auth.indexOf('function selectedMemberRoleHtml');
 const e=auth.indexOf('function accessHtml',s);
 const body=auth.slice(s,e);
 ok(body.includes('memberEditPhotoPolicy'),'photo tick in user/role settings (self)');
 ok(body.includes('memberEditLocationPolicy'),'location tick in user/role settings (self)');
 ok(auth.includes('photoPolicyHtml(m,"memberEditPhotoPolicy")'),'photo tick in member edit form');
 ok(auth.includes('data-save-photo-location'),'self save handler present');
 ok(auth.includes('setMemberPhotoPolicy')&&auth.includes('setMemberLocationPolicy'),'save functions kept');
}
ok(fs.readFileSync(path.join(root,'app.js'),'utf8').includes('ورژن 3.87'),'normal version');
ok(fs.readFileSync(path.join(dev,'app.js'),'utf8').includes('DEV 2.00'),'DEV version');
console.log('photo-location-user-settings: '+n+' checks passed');

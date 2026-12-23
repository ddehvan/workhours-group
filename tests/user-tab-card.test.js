const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const s=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 const i=a.indexOf('function userPanelHtml()');
 const seg=a.slice(i,i+2600);
 ok(!seg.includes('t("userTab")'),dir+' no کاربر drawer title');
 ok(seg.includes('userIdentity')&&seg.includes('esc(myName)')&&seg.includes('esc(u.email'),dir+' name with email under it');
 ok((seg.match(/sectionFold userFold/g)||[]).length===2,dir+' two uniform drawers in one card');
 ok(seg.includes('t("editProfile")')&&seg.includes('t("changePassword")'),dir+' edit + password drawers');
 ok(seg.includes('class="card signOutBtn" id="supaOut"'),dir+' خروج single box');
 ok(!seg.includes('<section class="card"><button'),dir+' no card around خروج button');
 ok(s.includes('#userCard>details.sectionFold.userFold'),dir+' uniform drawer style');
 ok(s.includes('.signOutBtn{'),dir+' sign out single box style');
}
console.log('user-tab-card',n,'checks passed');

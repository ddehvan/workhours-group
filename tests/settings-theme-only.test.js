const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const i=a.indexOf('if(orgTab==="settings"){');
 const seg=a.slice(i,i+420);
 ok(seg.includes('return appearanceHtml()+developerCardHtml();'),dir+' settings returns theme and developer card');
 ok(!seg.includes('ownerSettingsHtml()')&&!seg.includes('personalSettingsHtml')&&!seg.includes('inviteTemplateSettings'),dir+' no other settings panels');
 ok(!a.includes('resetSettingsCard')&&!a.includes('resetSettingsBtn'),dir+' reset option/button removed');
 ok(!a.includes('confirmResetSettings'),dir+' reset dialog removed');
 ok(a.includes('settings:["appearanceCard"]'),dir+' settings message anchor is theme card');
}
console.log('settings-theme-only',n,'checks passed');

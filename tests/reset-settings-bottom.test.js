const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const i=a.indexOf('برگشت به تنظیمات اولیه at the bottom');
 const seg=a.slice(i,i+500);
 ok(seg.indexOf('inviteTemplateSettings')<seg.indexOf('resetSettingsHtml()'),dir+' reset below متن دعوت');
 ok(a.includes('personalSettingsHtml(false)'),dir+' reset not inside personal settings');
}
console.log('reset-settings-bottom',n,'checks passed');

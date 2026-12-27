const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const c=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 ok(a.includes('memberNestedFold("appearanceFold",themeStr("title")'),'appearance drawer in settings');
 ok(a.includes('title:"تنظیمات ظاهری"'),'fa title');
 for(const id of ['mint','sky','sunny','lavender','rose','turquoise','purple','sunset','pink','gold','forest','ocean','gray','night']){
   ok(a.includes('"'+id+'"'),'theme '+id);
   ok(c.includes('html[data-theme="'+id+'"]'),'css theme '+id);
 }
 ok(a.includes('savePref("theme",id)'),'per-user saved theme');
 ok(a.includes('prefKey("theme")'),'per-user theme key');
 ok(a.includes('applyTheme();'),'theme applied on prefs load');
 ok(a.includes('appearanceHtml()+((manager||showReportLang)'),'appearance in personal settings');
 ok(a.includes('return appearanceHtml()'),'settings appearance');
 const s=a.slice(a.indexOf('function settingsHasContent()'));
 ok(s.slice(0,220).includes('return true'),'settings tab for every user');
 ok(c.includes('.themeSwatch'),'swatches styled');
}
for(const id of ['clock','report','invites','orgs','definitions','settings','user'])
  ok(fs.readFileSync(path.join(root,'auth.js'),'utf8').includes('"'+id+'"'),'section '+id);
ok(fs.readFileSync(path.join(root,'auth.js'),'utf8').includes('data-section-custom'),'custom colour picker');
ok(fs.readFileSync(path.join(root,'auth.js'),'utf8').includes('sectionResetAll'),'reset all sections');
console.log('appearance-theme',n,'checks passed');

const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 const tabs=a.slice(a.indexOf('function bottomTabs()'),a.indexOf('var NAV_ICONS'));
 ok(tabs.indexOf('["clock",t("clockTab")]')<tabs.indexOf('["report",t("reportTab")]'),'Main first');
 ok(tabs.indexOf('tabs.push(settings,backup,["user",t("userTab")])')>tabs.indexOf('["report",t("reportTab")]'),'User last');
 ok(a.includes('dir="\'+((lang()==="fa"||lang()==="ar")?"rtl":"ltr")+\'"'),'LTR/RTL nav direction');
 ok(css.includes('display:flex;flex-direction:row;'),'row follows direction');
 ok(a.includes('orgTab = "clock", entryTabPending = true'),'entry starts Main');
 ok(!a.includes('orgTab=localStorage.getItem(prefKey("org-tab"))'),'previous tab not restored on entry');
 ok(a.includes('entryTabs.some(function(tab){return tab[0]==="clock";})?"clock":entryTabs[0][0]'),'Main selected when available');
 ok(a.includes('entryFocusPending=true')&&a.includes('entryBtn.focus({preventScroll:true})'),'Main focused on entry');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.63'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v202'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.76'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v77'),'DEV cache');
console.log('tab-order',n,'checks passed');

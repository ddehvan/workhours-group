const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const start=a.indexOf('function settingsHasContent()');
 const end=a.indexOf('var NAV_ICONS',start);
 const tabs=a.slice(start,end);
 ok(start>=0&&end>start,'empty-tab helpers');
 ok(tabs.includes('if(spaces.owner) return true;'),'program manager settings has content');
 ok(tabs.includes('return o.myRole==="manager"||canSelectReportPhotoLanguage()||'),'manager/report-permitted settings');
 ok(tabs.includes('Reset alone does not make Settings a real tab'),'ordinary reset-only settings empty');
 ok(tabs.includes('if(id==="clock"||id==="report") return canClock();'),'clock/report content gate');
 ok(tabs.includes('if(id==="invites") return !!(o&&(canManageOrg()||canInvite()));'),'invites content gate');
 ok(tabs.includes('if(id==="branches") return canSeeBranchesTab();'),'branches content gate');
 ok(tabs.includes('if(id==="access") return !!(o&&canSeeAccessTab());'),'access content gate');
 ok(tabs.includes('backupDestOptions().length>0'),'backup destination content gate');
 ok(tabs.includes('return tabs.filter(function(tab){return tabHasContent(tab[0]);});'),'empty tabs filtered');
 ok(tabs.indexOf('["clock",t("clockTab")]')<tabs.indexOf('["report",t("reportTab")]'),'Main first preserved');
 ok(tabs.indexOf('tabs.push(settings,backup,["user",t("userTab")])')>tabs.indexOf('["report",t("reportTab")]'),'User last preserved');
 ok(a.includes('var nav=bottomNavHtml(normalizeOrgTab());'),'active tab normalized before panel/nav');
 ok(a.includes('function orgPanelsHtml(){\n    normalizeOrgTab();'),'hidden active tab cannot render panel');
 ok(!a.includes('orgTab=canClock()?"clock":"settings"'),'no fallback to possibly empty Settings');
 ok(!a.includes('if(orgTab==="access") orgTab="settings";'),'access fallback not empty Settings');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.62'),'normal version');
ok(fs.readFileSync(path.join(root,'app.js'),'utf8').includes('ورژن 3.62'),'normal header version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v201'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.75'),'DEV version');
ok(fs.readFileSync(path.join(dev,'app.js'),'utf8').includes('DEV 1.75'),'DEV header version');
ok(fs.readFileSync(path.join(dev,'auth.js'),'utf8').includes('[DEV 1.75 ERROR]'),'DEV diagnostic version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v76'),'DEV cache');
console.log('empty-tabs',n,'checks passed');

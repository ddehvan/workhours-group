const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(a.includes('definitionsTab:"تعاریف"'),'FA definitions tab');
 ok((a.match(/definitionsTab:/g)||[]).length===14,'definitions label in 14 languages');
 ok(a.includes('function canSeeDefinitionsTab()'),'definitions permission helper');
 ok(a.includes('canManageBranches()||canSeeAccessTab()'),'branches or access permission');
 ok(a.includes('tabs.push(["definitions",t("definitionsTab")])'),'definitions tab added');
 ok(!a.includes('tabs.push(["access"'),'no separate access tab');
 ok(!a.includes('["backup",t("backupTab")]'),'backup tab removed for now');
 ok(a.includes('definitions:\'<svg'),'definitions nav icon');
 ok(a.includes('if(orgTab==="definitions"&&o&&canSeeDefinitionsTab())'),'definitions panel gated');
 ok(a.includes('canManageBranches()?branchesPanelHtml(o):""'),'branches inside definitions');
 ok(a.includes('accessHtml(o);'),'accesses inside definitions');
 ok(!a.includes('var branches=o&&canManageBranches()?branchesPanelHtml(o):"";'),'branches no longer in settings');
 ok(a.includes('if(orgTab==="branches"||orgTab==="access")'),'saved branches/access tab redirected');
 ok(a.includes('if(orgTab==="backup") orgTab=tabs[0][0];'),'saved backup tab redirected');
 ok(a.includes('id="branchesCard"')&&a.includes('id="accessSettings"'),'branch/access cards preserved');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.70'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v209'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.83'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v84'),'DEV cache');
console.log('definitions-tab',n,'checks passed');

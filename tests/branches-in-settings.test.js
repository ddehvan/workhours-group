const fs=require('fs'),assert=require('assert');
for(const root of ['../','../../workhours-group-dev/']){
 const s=fs.readFileSync(__dirname+'/'+root+'auth.js','utf8');
 assert(!s.includes('tabs.push(["branches"'),'no branches tab');
 assert(!s.includes('canSeeBranchesTab'),'no branches-tab helper');
 assert(s.includes('function branchesPanelHtml(o)'),'branches panel extracted');
 assert(s.includes('var branches=o&&canManageBranches()?branchesPanelHtml(o):"";'),'branches rendered in settings for permitted users');
 assert(s.includes('canManageOrg()||canManageBranches()'),'settings tab shown when branches permitted');
 assert(s.includes('if(orgTab==="branches")'),'saved branches tab redirected');
 assert(s.includes('id="branchesCard"')&&s.includes('id="branchSave"'),'branch list/form preserved');
}
console.log('branches-in-settings: 14 checks passed');

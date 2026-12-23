const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(auth.includes('if(item.h.getAttribute&&item.h.getAttribute("data-no-fold"))return;'),'inner heading is not folded');
 ok(!auth.includes('t(editing?"payItemEdit":"payItemAdd")'),'no duplicate inner pay-items title');
 ok(auth.includes('reportHeading("h2",t(editing?"manualClockEdit":"manualClock")'),'manual clock single outer title, form folds with it');
 ok(!auth.includes('esc(t(editing?"manualClockEdit":"manualClock"))'),'no duplicate inner manual title blocking fold');
 ok(!auth.includes('<h3>\'+esc(t(editing?"payItemEdit":"payItemAdd"))'),'no nested pay-items fold heading');
 ok(!auth.includes('reportPersonName(o):"")+\'<h3>\''),'no nested manual-clock fold heading');
 ok(auth.includes('node.tagName==="SECTION")break'),'fold stops at next section card, sections appear once');
 ok(!auth.includes('hasAttribute("data-save-access-card"))break'),'access save stays inside its fold');
 ok(auth.includes('t("orgMembersTitle")'),'title is organization members');
 ok(auth.includes('canManageBranches()?branchesPanelHtml(o):"")+accessHtml(o)'),'members inside definitions tab');
 ok(!auth.includes('personal+accessHtml(o)'),'members not in settings');
 ok(auth.includes('orgMembersHtml(true)'),'previous members list inside definitions members title');
 ok(!auth.includes('myInviteesHtml()+orgMembersHtml()'),'members list not duplicated in invites');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 4.13'),'normal version');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.95'),'DEV version');
console.log('nested-single-fold',n,'checks passed');

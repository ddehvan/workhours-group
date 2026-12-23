const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const seg=a.slice(a.indexOf('function orgMembersHtml'),a.indexOf('function orgMembersHtml')+3500);
 ok(!seg.includes('m0.user_id!==meId&&!m0.platform_owner'),'self not filtered out');
 ok(seg.includes('!m0.platform_owner'),'program manager still hidden');
 ok(seg.includes('o.myRole==="manager"'),'manager self row added');
 ok(seg.includes('is_self:true'),'self row marked');
 ok(seg.includes("m0.user_id===meId||!canEditUsers()?'':'<span>'"),'self view only, others need manager grant');
 ok(a.includes('o.myRole==="manager"||!!myPermsOf(o).manage_members'),'grant is manage_members access');
 ok(seg.includes('m0.user_id!==meId&&canEditUsers()&&editingMemberId===m.id'),'no edit form for self');
 ok(a.includes('return !!(m&&m.user_id!==u.id)'),'handlers refuse self actions');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 4.18'),'normal version');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 2.30'),'DEV version');
console.log('manager-self-member-list',n,'checks passed');

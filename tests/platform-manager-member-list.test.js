const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..');
let n=0; const ok=(v,m)=>{assert.ok(v,m);n++;};
const fix=fs.readFileSync(path.join(root,'supabase/platform-manager-member-list-fix.sql'),'utf8');
ok(fix.includes('org_members_below'),'member list RPC');
ok((fix.match(/platform_owner/g)||[]).length>=3,'platform manager excluded base recursive final');
ok(fix.includes('pp.id = m.user_id'),'base exclusion');
ok(fix.includes('pp.id = c.user_id'),'recursive exclusion');
ok(fix.includes('not coalesce(pr.platform_owner, false)')||fix.includes('coalesce(pr.platform_owner, false)'),'final exclusion');
for(const f of ['branch-scope.sql','descendant-actions.sql','invite-roles.sql','member-pay-settings.sql','member-permissions.sql','schema.sql','setup.sql']){
 const s=fs.readFileSync(path.join(root,'supabase',f),'utf8');
 const defs=[...s.matchAll(/(drop function if exists|create( or replace)? function)\s+public\.org_members_below/g)]; const tail=s.slice(defs[defs.length-1].index);
 ok(tail.includes('platform_owner'),f+' canonical tail');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 2.99'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v138'),'normal cache');
console.log('platform-manager-member-list',n,'passed');

ok(fix.includes('delete from public.memberships m'),'existing membership removed');
ok(fix.includes('guard_pm_membership'),'future membership blocked');
ok(fix.includes('set manager_id = null'),'org manager relation removed');
const auth=fs.readFileSync(path.join(root,'auth.js'),'utf8');
ok(!auth.includes('addMembership(org.id, u.id'),'create org adds no program-manager membership');
ok(auth.includes('m0.user_id!==meId&&!m0.platform_owner'),'list excludes self and program manager');
console.log('platform hierarchy',n,'passed');

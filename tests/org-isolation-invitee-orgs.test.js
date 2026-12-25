const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
const auth=fs.readFileSync(path.join(root,'auth.js'),'utf8');
const devAuth=fs.readFileSync(path.join(dev,'auth.js'),'utf8');
const sql=fs.readFileSync(path.join(root,'supabase/org-isolation-invitee-orgs.sql'),'utf8');
// Two org managers, same person in both orgs: each sees only own org.
function visible(rows,selectedOrgId,isProgramManager){
  return isProgramManager?rows:rows.filter(r=>r.org_id===selectedOrgId);
}
const rows=[{org_id:'berre',org_name:'Berre Furniture',role:'employee'},
            {org_id:'wooddale',org_name:'Wood Dale Furniture',role:'seller'}];
assert.deepStrictEqual(visible(rows,'wooddale',false).map(r=>r.org_name),['Wood Dale Furniture']);
assert.deepStrictEqual(visible(rows,'berre',false).map(r=>r.org_name),['Berre Furniture']);
assert.strictEqual(visible(rows,'wooddale',true).length,2,'program manager unchanged');
// Client: list subtitle + edit rows + remove guard scoped to selected org.
for(const s of [auth,devAuth]){
  assert(s.includes('rows.filter(function(r){return r.org_id===o.id;})'));
  assert(s.includes('var orgs=noMembership?"":isProgramManager()?(m.org_names||""):(selOrg?selOrg.name:"");'));
  assert(s.includes('btn.getAttribute("data-org-id")!==(selectedOrg()||{}).id'));
  assert(s.includes('data-org-id='));
}
// Server: read/remove/edit reject other org for non-owner.
assert(sql.includes('and (public.is_owner() or m.org_id = l.org_id)'));
assert(sql.includes('and (public.is_owner() or m.org_id = anchor.org_id)'));
assert.strictEqual((sql.match(/raise exception 'Not allowed'/g)||[]).length>=2,true);
assert(sql.includes('and (public.is_owner() or org_id = l.org_id)'),'edit scoped');
assert(sql.includes('and (public.is_owner() or m.org_id = l.org_id)\n),'),'org_names scoped');
assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.78'));
assert(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.91'));
console.log('org-isolation-invitee-orgs ok');

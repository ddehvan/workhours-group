const fs=require('fs'),assert=require('assert');
const auth=fs.readFileSync('auth.js','utf8');
const index=fs.readFileSync('index.html','utf8');
const sql=fs.readFileSync('supabase/clock-punch.sql','utf8');
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
// Render never blank: guard + fallback card + static checking card.
ok(auth.includes('try { renderInner(); }'),'render guard');
ok(auth.includes('renderErrorCard'),'render fallback card');
ok(index.includes('Checking server...'),'static fallback not empty');
// SQL audit: only real organizations-schema tables, never groups.
ok(!/public\.groups\b/.test(sql),'no public.groups');
const allowed=new Set(['organizations','memberships','membership_branches','branches','records','profiles','user_emails','user_settings','organization_roles','invitations','invitee_links','rates','closed_months','transfers','audit_log','member_access_perms']);
const used=new Set([...sql.matchAll(/(?:from|join|into|update|table)\s+public\.([a-z_]+)/g)].map(m=>m[1]));
for(const t of used)ok(allowed.has(t),'real table '+t);
ok(used.has('organizations'),'uses organizations');
ok(sql.includes('add column if not exists\nphoto_policy'),'photo_policy column ensured');
ok(sql.includes('add column if not exists\nlocation_policy'),'location_policy column ensured');
console.log('render-guard-sql-audit',n,'passed');

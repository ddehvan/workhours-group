const fs=require("fs"),path=require("path"),assert=require("assert");
const root=path.join(__dirname,"..");let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
for(const name of fs.readdirSync(path.join(root,"supabase")).filter(x=>x.endsWith(".sql"))){
 const s=fs.readFileSync(path.join(root,"supabase",name),"utf8");
 const matches=[...s.matchAll(/create or replace function\s+public\.accept_invitation/g)];
 if(!matches.length)continue;
 const tail=s.slice(matches[matches.length-1].index-2500);
 ok(tail.includes("memberships_org_user_uidx"),name+" unique index canonical");
 ok(!/on conflict \(org_id, user_id\)/.test(tail),name+" no fragile ON CONFLICT target in canonical accept");
 ok(tail.includes("select m.id into mid"),name+" update-or-insert accept");
}
// Exact live failure Dec 21: membership_link_sync called old
// sync_invitee_link, whose ON CONFLICT (inviter_id, lower(email))
// had no matching unique index (org_id partial indexes instead).
for(const name of fs.readdirSync(path.join(root,"supabase")).filter(x=>x.endsWith(".sql"))){
 const s=fs.readFileSync(path.join(root,"supabase",name),"utf8");
 ok(!/on conflict\s*\(\s*inviter_id\s*,\s*lower\(email\)\s*\)/i.test(s),name+" no fragile inviter/email ON CONFLICT");
 if(/sync_invitee_link\(|membership_link_sync|accept_invitation|invitation_link_sync/.test(s)){
  const tail=s.slice(-220000);
  ok(tail.includes("public.sync_invitee_link_org("),name+" canonical org-aware sync at end");
  ok(tail.includes("create trigger membership_link_sync"),name+" canonical membership trigger at end");
  ok(tail.includes("new.org_id"),name+" membership trigger org-aware");
  ok(!tail.includes("m.created_at"),name+" no missing memberships.created_at dependency");
 }
}
console.log("accept-on-conflict",n,"passed");

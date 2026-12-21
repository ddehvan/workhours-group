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
console.log("accept-on-conflict",n,"passed");

"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
const client=fs.readFileSync(path.join(root,"supabase-client.js"),"utf8");
const sql=fs.readFileSync(path.join(root,"supabase/invitees-load-fix.sql"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
ok(!auth.includes("my-invitees-all.sql"),"SQL note removed from UI");
ok(!auth.includes("inviteeSetupAll"),"old setup key removed");
ok(auth.includes('t("inviteeLoadRetry")'),"plain retry message");
ok(auth.includes("data-retry-invitees"),"retry button");
ok((auth.match(/inviteeLoadRetry:/g)||[]).length===14,"retry message 14 languages");
ok((auth.match(/inviteeRetry:/g)||[]).length===14,"retry button 14 languages");
ok(auth.includes("WGSupa.myAllInvitees().catch(function(){return WGSupa.myAllInvitees();})"),"RPC retried once");
ok(auth.includes("Number(m.pending_count||0)>0"),"registered pending shown waiting");
ok(client.includes("status=in.(pending,accepted)"),"fallback loads pending invitations");
ok(client.includes("/rest/v1/invitee_links?inviter_id=eq."),"fallback loads real invitee links");
ok(client.includes('r.status = "waiting_acceptance"'),"fallback registered waiting");
ok(client.includes('r.user_id = "registered:" + r.email'),"fallback waiting passes user filter");
ok(client.includes('r.status = "accepted"'),"fallback accepted active");
ok(sql.includes("then 'waiting_acceptance'"),"SQL waiting status");
ok(sql.includes("i.status = 'pending'"),"SQL pending invitation remains");
ok(sql.includes("from public.memberships mm"),"SQL accepted membership");
ok(sql.includes("invited_by_email"),"SQL matches inviter email");
ok(sql.includes("public.user_emails e"),"SQL matches secondary email");
ok(sql.includes("add column if not exists"),"SQL adds missing columns");
ok(!sql.includes("--"),"copy-safe no comments");
ok(Math.max.apply(null,sql.split("\n").map(x=>x.length))<=38,"short SQL lines");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 2.83"),"version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v122"),"cache");
ok(client.includes("api.inviteLinkInfo(r._invitationId)"),"fallback checks account via invitation");
ok(sql.includes("public.email_has_account"),"SQL email account check");
ok(auth.includes("invited_by:(WGSupa.user()||{}).id"),"draft send records parent");
ok(client.includes("if (!r.invited_by) r.invited_by"),"update invitation records parent");
ok(sql.includes("set invited_by = o.created_by"),"manager invitation parent backfill");
ok(sql.includes("set inviter_id = i.invited_by"),"invitee link parent backfill");
console.log("invitees-load tests passed:",n);
/* Root-cause guard: older migrations redefined my_all_invitees and
   running one later regressed registered-waiting invitees. Every SQL
   file that defines it must end with the canonical definition. */
const sqlDir=path.join(root,"supabase");
fs.readdirSync(sqlDir).filter(f=>f.endsWith(".sql")).forEach(f=>{
  const body=fs.readFileSync(path.join(sqlDir,f),"utf8");
  if(!/create function\s+public\.my_all_invitees/.test(body)) return;
  const defs=[...body.matchAll(/create function\s+public\.my_all_invitees/g)]; const lastDef=defs[defs.length-1].index;
  const tail=body.slice(lastDef);
  ok(tail.includes("waiting_acceptance"),f+" canonical waiting tail");
  ok(tail.includes("pending_count"),f+" canonical pending count tail");
  ok(body.includes("public.email_has_account"),f+" canonical email check");
});

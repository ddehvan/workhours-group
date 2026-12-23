"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const canon=fs.readFileSync(path.join(root,"supabase/accept-invitation-fix.sql"),"utf8");
const client=fs.readFileSync(path.join(root,"supabase-client.js"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
ok(canon===fs.readFileSync(path.join(root,"supabase/invitees-load-fix.sql"),"utf8"),"accept SQL canonical");
ok(canon===fs.readFileSync(path.join(root,"supabase/delete-reinvite-fix.sql"),"utf8"),"delete reinvite canonical");
ok(canon.includes("inv.status not in (\n'pending', 'accepted'"),"accept idempotent");
ok(canon.includes("from public.branches b"),"stale branches filtered");
ok(canon.includes("delete from public.invitee_links l\nwhere lower(l.email)"),"duplicate links cleaned");
ok(canon.includes("status = 'accepted',\ninvitation_id = inv.id"),"inviter link active");
ok(canon.includes("set status = 'accepted',"),"pending invitation disappears");
ok(canon.includes("insert into public.memberships"),"membership created");
ok(canon.includes("exception\nwhen others then"),"claim cannot rollback accept");
ok(!canon.includes("--"),"copy-safe no comments");
ok(Math.max.apply(null,canon.split("\n").map(x=>x.length))<=38,"short SQL lines");
ok(client.includes("return call().catch(function(){return call();})"),"accept retried once");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 3.74"),"version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v213"),"cache");
const settingsCanon=fs.readFileSync(path.join(root,"supabase/settings-save-org-id-fix.sql"),"utf8").trimEnd();
const draftCanon=fs.readFileSync(path.join(root,"supabase/delete-user-draft-invitations.sql"),"utf8").trimEnd();
const memberCanon=fs.readFileSync(path.join(root,"supabase/platform-manager-member-list-fix.sql"),"utf8").trimEnd();
const accessCanon=fs.readFileSync(path.join(root,"supabase/access-tab-permission.sql"),"utf8").trimEnd().replace("\n"+settingsCanon,"");
const financialCanon=fs.readFileSync(path.join(root,"supabase/financial-settings-access.sql"),"utf8").trimEnd().replace("\n"+settingsCanon,"");
const dir=path.join(root,"supabase");
const bundleStart=canon.lastIndexOf("alter table public.organizations\nadd column if not exists\nblocked");
const bundle=canon.slice(bundleStart).trimEnd().replace("\n"+draftCanon,"").replace("\n"+accessCanon,"").replace("\n"+financialCanon,"").replace("\n"+settingsCanon,"");
fs.readdirSync(dir).filter(f=>f.endsWith(".sql")).forEach(f=>{
  const rawBody=fs.readFileSync(path.join(dir,f),"utf8");
  const body=rawBody.replace("\n"+settingsCanon,"");
  if(/create (or replace )?function\s+public\.(sync_invitee_link_org|claim_my_invitee_links|invitation_link_sync|my_all_invitees)/.test(body)){
    ok(rawBody.trimEnd().endsWith(settingsCanon)||body.trimEnd().endsWith(financialCanon)||(body.includes(bundle)&&(body.trimEnd().endsWith(draftCanon)||body.trimEnd().endsWith(accessCanon))),f+" ends canonical accept+draft fix");
  }else if(/accept_invitation/.test(body)){
    ok(rawBody.trimEnd().endsWith(settingsCanon)||body.trimEnd().endsWith(financialCanon)||(body.includes(bundle)&&(body.trimEnd().endsWith(draftCanon)||body.trimEnd().endsWith(accessCanon))),f+" ends canonical accept bundle");
  }
});
const auth=fs.readFileSync(path.join(root,"dev/auth.js"),"utf8");
const normalAuth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
ok(auth.includes("function diagnosticError(e, step)"),"DEV diagnostic error");
ok(!normalAuth.includes("diagnosticError"),"normal simple error");
ok(auth.includes('acceptStep="accept_invitation RPC"'),"diagnostic accept step");
ok(auth.includes('acceptStep="loadSpaces after accept"'),"diagnostic load step");
ok(auth.includes("d.details||d.detail")&&auth.includes("d.hint"),"diagnostic details hint");
console.log("accept-invitation tests passed:",n);

"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const sql=fs.readFileSync(path.join(root,"supabase/delete-reinvite-fix.sql"),"utf8");
const canon=fs.readFileSync(path.join(root,"supabase/invitees-load-fix.sql"),"utf8");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
ok(sql===canon,"delete-reinvite SQL is canonical");
ok(sql.includes("drop index if exists\npublic.invitee_links_email_key"),"old email-only index dropped");
ok(sql.includes("invitee_links_parent_org_child_key"),"parent org child key");
ok(sql.includes("invitee_links_inviter_org_child_key"),"inviter org child key");
ok(sql.includes("when unique_violation then"),"sync upsert survives race");
ok(sql.includes("or l.org_id is null"),"legacy null-org link reused");
ok(sql.includes("then 'pending'"),"reinvite resets stale accepted");
ok(sql.includes("then 'waiting_acceptance'"),"registered waiting shown");
ok(sql.includes("delete from public.invitations i\nwhere i.id <> new.id"),"reinvite cleans old invitations");
ok(sql.includes("delete from public.invitee_links l\nwhere l.id <> v_id"),"reinvite cleans stale links");
ok(sql.includes("public.delete_my_invitee_link"),"canonical delete function");
ok(sql.includes("delete from public.invitations i\nwhere i.invited_by = auth.uid()"),"delete cleans caller invitations");
ok(sql.includes("or lower(x.email) = lower(l.email)"),"delete cleans caller links by email");
ok(sql.includes("if new.status = 'draft' then"),"draft does not create link");
ok(!sql.includes("--"),"copy-safe no comments");
ok(Math.max.apply(null,sql.split("\n").map(x=>x.length))<=38,"short SQL lines");
ok(auth.includes("invitee_links|duplicate key"),"raw duplicate error hidden");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 3.06"),"version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v145"),"cache");
const settingsCanon=fs.readFileSync(path.join(root,"supabase/settings-save-org-id-fix.sql"),"utf8").trimEnd();
const draftCanon=fs.readFileSync(path.join(root,"supabase/delete-user-draft-invitations.sql"),"utf8").trimEnd();
const memberCanon=fs.readFileSync(path.join(root,"supabase/platform-manager-member-list-fix.sql"),"utf8").trimEnd();
const accessCanon=fs.readFileSync(path.join(root,"supabase/access-tab-permission.sql"),"utf8").trimEnd().replace("\n"+settingsCanon,"");
const financialCanon=fs.readFileSync(path.join(root,"supabase/financial-settings-access.sql"),"utf8").trimEnd().replace("\n"+settingsCanon,"");
const dir=path.join(root,"supabase");
fs.readdirSync(dir).filter(f=>f.endsWith(".sql")).forEach(f=>{
  const rawBody=fs.readFileSync(path.join(dir,f),"utf8");
  const body=rawBody.replace("\n"+settingsCanon,"");
  if(/create (or replace )?function\s+public\.(sync_invitee_link_org|claim_my_invitee_links|invitation_link_sync|my_all_invitees)/.test(body)){
    ok((rawBody.trimEnd().endsWith(settingsCanon)||body.trimEnd().endsWith(draftCanon)||body.trimEnd().endsWith(accessCanon)||body.trimEnd().endsWith(financialCanon)),f+" ends canonical accept+draft fix");
  }else if(/accept_invitation|membership_link_sync/.test(body)){
    const bundleStart=canon.lastIndexOf("alter table public.organizations\nadd column if not exists\nblocked");
    ok((rawBody.trimEnd().endsWith(settingsCanon)||body.trimEnd().endsWith(draftCanon)||body.trimEnd().endsWith(accessCanon)||body.trimEnd().endsWith(financialCanon)),f+" ends canonical accept bundle");
  }
});
console.log("delete-reinvite tests passed:",n);

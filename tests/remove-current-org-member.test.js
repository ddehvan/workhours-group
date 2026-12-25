"use strict";
const fs = require("fs"), path = require("path"), assert = require("assert");
const here = path.join(__dirname, "..");
const isDev = fs.readFileSync(path.join(here, "index.html"), "utf8").includes("DEV ");
const root = isDev ? path.join(here, "..", "workhours-group") : here;
const dev = isDev ? here : path.join(root, "..", "workhours-group-dev");
let n = 0;
function ok(c, m) { assert.ok(c, m); n++; }

for (const dir of [root, dev]) {
  const auth = fs.readFileSync(path.join(dir, "auth.js"), "utf8");
  const client = fs.readFileSync(path.join(dir, "supabase-client.js"), "utf8");
  ok(auth.includes('t("confirmRemoveMember")'), dir + " current-org confirm");
  ok(auth.includes("WGSupa.removeDescendantOrg(m.membership_id,m.membership_id)"),
     dir + " org member removes only membership");
  ok(auth.includes("WGSupa.removeInviteeLinkCurrentOrg(m.id,o.id)"),
     dir + " invitee removes only current org");
  ok(auth.includes('t("memberRemoved")'), dir + " removed message");
  for (const gone of ["confirmDeleteUser", "userDeleted",
                      "deleteDescendantUser", "deleteMyInviteeLink", "deleteMyInvitee"])
    ok(!auth.includes(gone), dir + " no whole-account " + gone);
  ok(client.includes('"/rest/v1/rpc/remove_invitee_link_current_org"'),
     dir + " current-org RPC client");
  ok(!client.includes("delete_descendant_user") &&
     !client.includes("delete_my_invitee_link"),
     dir + " no whole-account delete RPC client");
  const confirmCount =
    (auth.match(/(^|[,{ ])confirmRemoveMember:/g) || []).length;
  ok(confirmCount === 14, dir + " confirm in 14 languages");
}

const sql = fs.readFileSync(
  path.join(root, "supabase/remove-current-org-member.sql"), "utf8");
ok(sql.includes("create or replace function public.remove_invitee_link_current_org"),
   "current-org RPC");
ok(sql.includes("delete from public.memberships where id = t.id"),
   "membership deleted");
ok(sql.includes("org_id = p_org"), "scoped to current organization");
ok(!sql.includes("delete from public.records"), "records preserved");
ok(!sql.includes("delete from auth.users"), "account preserved");
ok(!sql.includes("delete from public.profiles"), "profile preserved");
ok(sql.includes("drop function if exists public.delete_descendant_user(uuid)"),
   "whole-account descendant delete dropped");
ok(sql.includes("drop function if exists public.delete_my_invitee_link(uuid)"),
   "whole-account invitee delete dropped");
for (const name of ["schema.sql", "setup.sql"]) {
  const body = fs.readFileSync(path.join(root, "supabase", name), "utf8");
  ok(body.includes("remove_invitee_link_current_org"), name + " current-org RPC");
  ok(body.trimEnd().endsWith("commit;"), name + " ends complete");
}
ok(fs.readFileSync(path.join(root, "index.html"), "utf8")
     .includes("Version 5.22"), "normal version");
ok(fs.readFileSync(path.join(root, "sw.js"), "utf8")
     .includes("workhours-group-v356"), "normal cache");
ok(fs.readFileSync(path.join(dev, "index.html"), "utf8")
     .includes("DEV 3.32"), "DEV version");
ok(fs.readFileSync(path.join(dev, "sw.js"), "utf8")
     .includes("workhours-group-dev-v226"), "DEV cache");

// Live-schema guard: uuid memberships only, no parallel tables.
ok(sql.includes("public.memberships(id uuid, org_id uuid"),"live memberships uuid documented");
ok(sql.includes("Live memberships uuid schema not found"),"live memberships uuid guard");
ok(!/create table[^;]*(organization_memberships|organization_invites)/i.test(sql),"no parallel membership tables");
ok(!/\bbigint\b/i.test(sql.replace(/--[^\n]*/g,"")),"no bigint org ids");
console.log("remove-current-org-member", n, "ok");

for (const dir of [root, dev]) { const auth = fs.readFileSync(path.join(dir, "auth.js"), "utf8"); ok(auth.includes("if(!m||!m.membership_id) return \"\";")&&auth.includes("canActOnInviteMember(m,(orgMemberRows||[]).map(orgMemberAsMember))"), dir + " selected remove only subordinate"); ok(!auth.includes("function myInviteesHtml"), dir + " people I invited section removed"); const sec = auth.slice(auth.indexOf("function inviteMembersHtml"), auth.indexOf("function ps(key)", auth.indexOf("function inviteMembersHtml"))); ok(sec.includes("!!m.membership_id&&m.membership_org_id===o.id"), dir + " invite members are real memberships only"); ok(sec.includes("data-remove-member") && sec.includes("data-block-member"), dir + " remove and block only on member rows"); }
console.log("remove and block hidden without membership ok");

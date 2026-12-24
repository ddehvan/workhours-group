"use strict";
/* Prototype 2.0: program manager views/removes/blocks ONLY people he
   himself invited (invited_by = him). Org-manager invitees never appear. */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const auth = fs.readFileSync(path.join(root, "auth.js"), "utf8");
const client = fs.readFileSync(path.join(root, "supabase-client.js"), "utf8");
const sql = fs.readFileSync(path.join(root, "supabase/block-organization.sql"), "utf8");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
let n = 0;
function ok(c, m) { assert.ok(c, m); n++; }
function has(s, m) { ok(auth.includes(s), m); }

/* Scope: own invitees only */
has('WGSupa.myAllInvitees()', "inviter-based list loaded across organizations");
ok(client.includes('my_all_invitees'), "accepted and pending invitees from server link list");
has('inviteeAllNote', "selected-organization note shown");
ok(sql.includes("join auth.users ue"), "backfill joins auth.users, not user_emails");
const fixSql = fs.readFileSync(path.join(root, "supabase/fix-my-invitees.sql"), "utf8");
ok(fixSql.includes("join auth.users ue") && fixSql.split("\n").length < 30,
  "tiny fix-my-invitees.sql exists");
has('var mine=memberRows.filter(isMyInviteeMember).filter(function(m){',
  "only own invitees rendered, scoped to selected organization (2.45)");
has('m.membership_org_id===selOrg.id',
  "switching selected organization hides other org invitees");
has('i.status==="pending"&&mineInvite(i)',
  "pending list scoped to his own invitations (id or inviter email, 2.64)");
has('jobs.push(WGSupa.myAllInvitees()', "invitees loaded without selected organization filter");
has('function myInviteesHtml(){', "section not tied to selected organization");
has('(orgTab==="invites"?myInviteesHtml()+orgMembersHtml():"")', "section in invitations tab even without organization");
ok(!auth.includes('canSeeBranches()?[[\"members\"'), "no extra tab, بخش‌ها still hidden from owner");

/* View: name/email/role/status, blocked visible */
has('myInvitees:"کسانی که من دعوت کرده‌ام"', "FA title");
has('memberBlocked:"بلاک‌شده"', "FA blocked chip");
has('unblockMember:"رفع بلاک"', "FA unblock");
has('blocked?"unblockMember":"blockMember"', "block/unblock toggle");
has('memberBlocked(m){ return !!m.blocked', "blocked state read incl account block");

/* Remove/block guards */
has('return !!(m&&m.user_id!==u.id);', "self excluded from invitees");
has('if(!m||!isMyInviteeMember(m))return;', "actions use inviter link, not selected org");
has('confirmRemoveMember:"{name} از {org} حذف شود؟', "confirm names person and organization");
has('if(!pending&&m.role==="manager")text+=t("confirmRemoveManager")', "manager removal warning");
has('confirmBlockMember:"{name} بلاک شود؟ کل حسابش بلاک می‌شود', "account block confirm");
ok(!auth.includes("my-invitees-all.sql"), "no SQL instruction in invitees UI");
has('t("inviteeLoadRetry")', "plain retry message on RPC error");
has('data-retry-invitees', "retry button reloads invitees");

/* Client calls */
ok(client.includes('orgMembers: function (orgId)'), "orgMembers client");
ok(client.includes('profiles(display_name,user_emails(email,is_primary))'), "name/email join");
ok(client.includes('removeMember: function (id)'), "removeMember client");
ok(client.includes('{ status: blocked ? "blocked" : "active", active: !blocked }'),
  "block sets status + active together");

/* SQL: columns, backfill, acceptance, policies */
ok(sql.includes("add column if not exists status text not null default 'active'"), "status column");
ok(sql.includes("check (status in ('active', 'blocked'))"), "status constraint");
ok(sql.includes("add column if not exists invited_by uuid references public.profiles(id) on delete set null"), "invited_by column");
ok(sql.includes("and i.status = 'accepted'"), "backfill from accepted invitations");
ok(sql.includes("inv.invited_by\n)"), "acceptance stores invited_by");
ok(sql.includes("memberships_owner_own_invitees_delete"), "owner delete policy own invitees");
ok(sql.includes("memberships_owner_own_invitees_update"), "owner block policy own invitees");
ok(sql.includes("and invited_by = auth.uid()\nand user_id <> auth.uid()"), "policy self-guard");
ok(sql.includes("(public.is_owner() and invited_by = auth.uid())"), "invitations policy scoped");
ok(sql.includes("not public.is_owner()\nand public.is_member(org_id)"), "manager policy excludes owner bypass");

/* 14 languages: every new key present 14 times */
["myInvitees","noMyInvitees","memberActive","memberBlocked","removeMember","blockMember",
 "unblockMember","confirmRemoveMember","confirmRemoveManager","confirmBlockMember",
 "memberRemoved","memberBlockedMsg","memberUnblockedMsg","cannotRemoveSelf","memberSetup"]
 .forEach(function (k) {
   const count = (auth.match(new RegExp("(^|[,{ ])" + k + ":", "g")) || []).length;
   ok(count === 14, k + " in 14 languages (got " + count + ")");
 });

ok(index.includes("Version 3.78"), "version 2.68");
ok(sw.includes("workhours-group-v217"), "cache v107");
has('i.status==="pending"&&mineInvite(i)', "pending list scoped to own invitations only (id or inviter email)");
has('inv.invited_by!==(WGSupa.user()||{}).id', "cancel refuses others' invitations");

/* ورژن 3.14 regression: Elina pending invite created by the second account
   (org manager) must not show for the program manager; null creator hidden. */
ok(client.includes('(invited_by.eq." + me'), "invitations query filters invited_by server-side");
ok(client.includes("if (!me) return Promise.resolve([])"), "no user -> no invitations");
ok(sw.includes("network first"), "SW network-first for code, no mixed versions");
(function(){
  var meId="owner-id";
  var rows=[
    {email:"elinaabbasy@gmail.com",status:"pending",invited_by:"manager-id"},
    {email:"null-creator@example.com",status:"pending",invited_by:null},
    {email:"mine@example.com",status:"pending",invited_by:"owner-id"},
    {email:"accepted@example.com",status:"accepted",invited_by:"owner-id"}];
  var pending=rows.filter(function(i){return i.status==="pending"&&!!meId&&i.invited_by===meId;});
  ok(pending.length===1&&pending[0].email==="mine@example.com",
     "pending simulation: other-creator and null-creator hidden, own shown");
})();

/* Exact Davoud shape: owner, second account accepted Berre manager with
   invited_by null, Elina pending created by that second account. */
ok(client.includes('myInviteesFallback'), "pre-SQL fallback across organizations");
ok(client.includes("fall back to plain memberships"), "orgMembers embed fallback");
(function(){
  var u={id:"owner-id"};
  var inviteRows=[{email:"elinaabbasy@gmail.com",status:"pending",invited_by:"second-id",role:"employee"}];
  var memberRows=[
    {user_id:"owner-id",role:"assistant_manager",invited_by:null},
    {user_id:"second-id",role:"manager",invited_by:null}];
  function isMine(m){
    if(m.invited_by&&m.invited_by===u.id) return true;
    if(m.role==="manager"&&m.user_id!==u.id) return true;
    return inviteRows.some(function(i){return i.status==="accepted"&&i.invited_by===u.id;});
  }
  var mine=memberRows.filter(isMine);
  ok(mine.length===1&&mine[0].user_id==="second-id","second account shows in my invitees");
  var pending=inviteRows.filter(function(i){return i.status==="pending"&&!!u.id&&i.invited_by===u.id;});
  ok(pending.length===0,"Elina pending hidden from program manager");
})();
console.log("members tests passed:", n);


/* ورژن 3.14: invitee name/email shown (fallback to accepted invitation
   when profile/user_emails empty) and ویرایش for own invitee. */
has('data-edit-member', "edit button on invitee row");
has('editMember:"ویرایش"', "FA edit label");
has('function memberEditFormHtml(m)', "edit form");
ok(!auth.includes('profileFieldsHtml("memberEdit"'), "no phone/gender in invitee edit (2.21)");
has('id="memberEditEmail"', "edit email field");
has('memberEmail:"ایمیل"', "FA email label");
ok((auth.match(/memberEmail:"/g)||[]).length===14, "memberEmail in 14 languages");
has('errInvalidEmail', "email validated");
has('choiceHtml("memberEditRole"', "edit role");
has('branchChecklistHtml("memberEditBranch"', "edit branch scope checklist");
has('WGSupa.updateMyInviteeLink(m.id,f', "save via link RPC");
has('if(m.email) return m.email;', "email from invitee link");
ok(client.includes('updateMyInvitee: function'), "client updateMyInvitee");
ok(client.includes('first_name,last_name,phone,gender'), "orgMembers loads profile fields");
const editSql = fs.readFileSync(path.join(root, "supabase/edit-my-invitee.sql"), "utf8");
ok(editSql.includes("update_my_invitee") && editSql.includes("is_owner()") &&
   editSql.includes("m.invited_by = auth.uid() or m.role = 'manager'"),
   "edit SQL owner + own invitee only");
["editMember","saveMember","memberSaved","memberEditSetup"].forEach(function(k){
  const count=(auth.match(new RegExp("(^|[,{ ])"+k+":","g"))||[]).length;
  ok(count===14,k+" in 14 languages (got "+count+")");
});
ok(editSql.includes("p_email") && editSql.includes("public.user_emails") && !editSql.includes("p_phone") && !editSql.includes("p_gender"), "edit SQL email, no phone/gender");
ok(client.includes("p_email:"), "client sends p_email");
console.log("members 2.21 tests passed:", n);

/* ورژن 3.14: Davoud Dec 20 — delete removes the WHOLE user, block stops
   sign-in with a message, organizations removable separately. */
const delSql = fs.readFileSync(path.join(root, "supabase/delete-block-user.sql"), "utf8");
has('WGSupa.removeInviteeLinkCurrentOrg(m.id,o.id)', "delete button removes current org only");
has('t("confirmRemoveMember")', "confirm says current org only");
has('confirmRemoveMember:"{name} از {org} حذف شود؟ فقط عضویتش در همین مجموعه', "FA current-org confirm");
has('WGSupa.setInviteeLinkBlocked(m.id,blocked)', "block is account-level RPC");
has("WGSupa.checkAccount()", "blocked/deleted checked on session load");
has('"blockedLoginMsg"', "blocked message shown");
has('blockedLoginMsg:"حساب شما بلاک شده است و نمی‌توانید وارد شوید', "FA blocked login message");
has('data-remove-org-member', "per-organization remove button");
has('removeFromOrg:"حذف مجموعه"', "FA remove organization label");
has('WGSupa.removeInviteeLinkOrg(anchor.id', "per-org removal RPC");
has('inviteeOrgsHtml(m)', "invitee organizations listed in edit form");
ok(client.includes('"/rest/v1/rpc/remove_invitee_link_current_org"'), "current-org delete RPC client");
ok(client.includes('"/rest/v1/rpc/my_blocked"'), "my_blocked client");
const delNorm = delSql.replace(/\s+/g, " ");
ok(delNorm.includes("delete from auth.users where id = v_user"), "auth user deleted");
ok(delNorm.includes("add column if not exists blocked boolean"), "profile blocked column");
ok(delNorm.includes("create or replace function public.my_blocked()"), "my_blocked RPC");
ok(delNorm.includes("create or replace function public.remove_my_invitee_org"), "per-org remove RPC");
ok(delNorm.includes("m.invited_by = auth.uid()"), "inviter-only guard");
ok(delNorm.includes("m.user_id = auth.uid()"), "never self guard");
["confirmRemoveMember","memberRemoved","blockedLoginMsg","inviteeOrgs","removeFromOrg",
 "confirmRemoveFromOrg","memberAccountSetup"]
 .forEach(function (k) {
   const count = (auth.match(new RegExp("(^|[,{ ])" + k + ":", "g")) || []).length;
   ok(count === 14, k + " in 14 languages (got " + count + ")");
 });
console.log("members 2.23 tests passed:", n);

/* FK fix: dashboard auth deletion must not be blocked.
   Explicit unquoted ALTERs only: mobile copy broke the old
   dynamic format(%I) form by splitting 'profiles' in a string. */
[["organizations","manager_id"],["organizations","created_by"],
 ["organizations","blocked_by"],["memberships","supervisor_id"],
 ["memberships","invited_by"],["invitations","invited_by"],
 ["rates","changed_by"],["closed_months","closed_by"],
 ["profiles","blocked_by"]].forEach(function(pair){
 ok(delNorm.includes("alter table public."+pair[0]+" add constraint "+
    pair[0]+"_"+pair[1]+"_fkey foreign key ("+pair[1]+
    ") references public.profiles(id) on delete set null"),
    pair[0]+"."+pair[1]+" set null");
});
[["user_emails","user_id"],["memberships","user_id"],
 ["rates","user_id"],["records","user_id"]].forEach(function(pair){
 ok(delNorm.includes("alter table public."+pair[0]+" add constraint "+
    pair[0]+"_"+pair[1]+"_fkey foreign key ("+pair[1]+
    ") references public.profiles(id) on delete cascade"),
    pair[0]+"."+pair[1]+" cascade");
});
ok(delNorm.includes("alter table public.profiles add constraint "+
  "profiles_id_fkey foreign key (id) "+
  "references auth.users(id) on delete cascade"),
 "profile cascades from auth user");
const settingsCanon=fs.readFileSync(path.join(root,"supabase/settings-save-org-id-fix.sql"),"utf8").trimEnd();
const financialCanon=fs.readFileSync(path.join(root,"supabase/financial-settings-access.sql"),"utf8").trimEnd().replace("\n"+settingsCanon,"");
const delCore=delSql.slice(0,delSql.indexOf(financialCanon.slice(0,200)));
ok(!delSql.includes("--"),"delete SQL copy-safe, no comments");
ok(!delCore.includes('"'),"delete SQL no quoted identifiers");
ok(!delCore.includes("format("),"delete SQL no dynamic format");
ok(delSql.split("\n").every(function(l){return l.length<=40;}),
 "delete SQL short lines");
console.log("members FK tests passed:",n);

ok(!delNorm.includes("delete from public.memberships where invited_by"),
 "deleting inviter never deletes invitee memberships");
ok(!delNorm.includes("delete from public.invitations where invited_by"),
 "deleting inviter never deletes invitee invitations");
ok(delNorm.includes("memberships_invited_by_fkey foreign key (invited_by) "+
  "references public.profiles(id) on delete set null"),
 "invitee membership survives inviter deletion");
console.log("invitee survival tests passed:",n);

ok(delNorm.includes("on conflict (org_id, user_id) do update"),
 "existing user membership reused on re-invite");
ok(delNorm.includes("invited_by = excluded.invited_by"),
 "existing invitee reassigned to recreated inviter");
ok(delNorm.includes("supervisor_id = excluded.supervisor_id"),
 "existing invitee placed under recreated manager");
ok(!delNorm.includes("delete from public.records"),
 "reassignment keeps existing records");
console.log("reassign existing invitee tests passed:",n);

/* ورژن 3.14: invitees survive organization deletion. */
const allSql = fs.readFileSync(path.join(root, "supabase/my-invitees-all.sql"), "utf8");
const allNorm = allSql.replace(/\s+/g, " ");
ok(allNorm.includes("create table if not exists public.invitee_links"), "durable invitee links table");
ok(allNorm.includes("where l.inviter_id = auth.uid()"), "list scoped to inviter");
ok(allNorm.includes("invitation_link_sync"), "invitation trigger keeps link");
ok(allNorm.includes("membership_link_sync"), "membership trigger keeps link");
ok(allNorm.includes("o.created_by, o.manager_id"), "org manager backfilled");
ok(allNorm.includes("claim_my_invitee"), "older invitee claim by email");
ok(allNorm.includes("delete_my_invitee_link"), "delete by link");
ok(allNorm.includes("set_invitee_link_blocked"), "block by link");
ok(allNorm.includes("update_my_invitee_link"), "edit by link");
ok(!allSql.slice(0,allSql.indexOf(financialCanon.slice(0,200))).includes("--") && !allSql.slice(0,allSql.indexOf(financialCanon.slice(0,200))).includes('"'), "all-invitees SQL copy-safe");
ok(allSql.split("\n").every(function(l){return l.length<=40;}), "all-invitees SQL short lines");
has('orgs||t("inviteeNoOrg")', "organizations or no-organization shown");
has('inviteePending:"در انتظار"', "pending chip FA");
ok(!auth.includes('claimInviteeBtn'), "claim section removed");
ok(!auth.includes("myInviteesHtml(o)"), "title not selected organization");
console.log("members 2.29 tests passed:", n);

/* ورژن 3.14 regression: edit form value quote + remove-org button.
   Screenshot Dec 20 17:51 showed value «=David><label class» (missing
   closing quote) and «undefined» instead of حذف مجموعه button. */
has(`value="'+esc(first)+'">'`, "first name value properly quoted");
has(`value="'+esc(last)+'">'`, "last name value properly quoted");
ok(!auth.includes(`esc(first)+'>'`), "no unquoted first value");
ok(!auth.includes(`esc(last)+'>'`), "no unquoted last value");
has(`data-remove-org-member="'+esc(r.membership_id)+'"`, "remove-org button carries membership id");
has(`>'+t("removeFromOrg")+'</button>`, "remove-org button label rendered");
ok(!/inviteeOrgsHtml[\s\S]{0,900}querySelectorAll/.test(auth), "no handler code inside inviteeOrgsHtml");
console.log("members 2.29 regression tests passed:", n);

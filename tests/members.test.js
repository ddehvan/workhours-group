"use strict";
/* Prototype 1.8: program manager views/removes/blocks ONLY people he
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
has('function isMyInviteeMember(m){ var u=WGSupa.user()||{}; return !!(spaces&&spaces.owner&&m&&m.invited_by&&m.invited_by===u.id); }',
  "member list scoped to invited_by = program manager");
has('var mine=memberRows.filter(isMyInviteeMember);', "only own invitees rendered");
has('i.status==="pending"&&(!(spaces&&spaces.owner)||i.invited_by===meId)',
  "pending list for program manager scoped to his own invitations");
has('if(spaces&&spaces.owner) jobs.push(WGSupa.orgMembers(o.id)',
  "members loaded only for program manager");
has('function myInviteesHtml(o){\n    if(!(spaces&&spaces.owner)) return "";',
  "section hidden from other roles");
has('inviteForm+myInviteesHtml(o)', "section in invitations tab, bottom nav unchanged");
ok(!auth.includes('canSeeBranches()?[[\"members\"'), "no extra tab, بخش‌ها still hidden from owner");

/* View: name/email/role/status, blocked visible */
has('myInvitees:"کسانی که من دعوت کرده‌ام"', "FA title");
has('memberBlocked:"بلاک‌شده"', "FA blocked chip");
has('unblockMember:"رفع بلاک"', "FA unblock");
has('t(blocked?"unblockMember":"blockMember")', "block/unblock toggle");
has('memberBlocked(m){ return m.status==="blocked"||m.active===false; }', "blocked state read");

/* Remove/block guards */
has('if(m.user_id===u.id){msg=t("cannotRemoveSelf")', "self remove/block blocked in UI");
has('if(!o||!m||!isMyInviteeMember(m))return;', "actions refuse non-own invitees");
has('confirmRemoveMember:"{name} از {org} حذف شود؟', "confirm names person and organization");
has('if(m.role==="manager")text+=t("confirmRemoveManager")', "manager removal warning");
has('confirmBlockMember:"{name} در {org} بلاک شود؟', "block confirm");
has('t("memberSetup")', "setup message when SQL not run");

/* Client calls */
ok(client.includes('orgMembers: function (orgId)'), "orgMembers client");
ok(client.includes('profiles(display_name,user_emails(email,is_primary))'), "name/email join");
ok(client.includes('removeMember: function (id)'), "removeMember client");
ok(client.includes('{ status: blocked ? "blocked" : "active", active: !blocked }'),
  "block sets status + active together");

/* SQL: columns, backfill, acceptance, policies */
ok(sql.includes("add column if not exists status text not null default 'active'"), "status column");
ok(sql.includes("check (status in ('active', 'blocked'))"), "status constraint");
ok(sql.includes("add column if not exists invited_by uuid references public.profiles(id)"), "invited_by column");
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

ok(index.includes("Prototype 1.8"), "version 1.8");
ok(sw.includes("workhours-group-v33"), "cache v33");
console.log("members tests passed:", n);

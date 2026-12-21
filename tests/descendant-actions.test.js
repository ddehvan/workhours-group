"use strict";
/* ورژن 2.84: higher manager sees all descendants (Maryam invited
   by Elina) with ویرایش/حذف/بلاک/ارسال دعوتنامه, not only direct
   invitees. Ancestors + org manager + program manager. */
const fs = require("fs");
let n = 0;
function ok(c, m) { if (!c) { console.error("FAIL", m); process.exit(1); } n++; }
const auth = fs.readFileSync("auth.js", "utf8");
const client = fs.readFileSync("supabase-client.js", "utf8");
const sql = fs.readFileSync("supabase/descendant-actions.sql", "utf8");

ok(auth.includes("function orgMemberAsMember(m)"), "org row mapped");
ok(auth.includes("function findMemberRow(id)"), "combined lookup");
ok(auth.includes('id:"org:"+m.membership_id'), "descendant row id");
ok(auth.includes("fromOrgMembers:true"), "descendant flag");
/* Buttons on descendant rows in اعضای مجموعه */
const orgHtml = auth.slice(auth.indexOf("function orgMembersHtml()"),
  auth.indexOf("function orgPanelsHtml()"));
for (const b of ["data-invite-member", "data-edit-member",
                 "data-block-member", "data-remove-member"])
  ok(orgHtml.includes(b), "button " + b + " on descendant row");
ok(orgHtml.includes('t("sendInvitationBtn")'), "send invitation label");
ok(orgHtml.includes('t("editMember")'), "edit label");
ok(orgHtml.includes('blocked?"unblockMember":"blockMember"'), "block toggle");
ok(orgHtml.includes('t("removeMember")'), "delete label");
ok(orgHtml.includes("memberEditFormHtml(m)"), "edit form on descendant");
ok(orgHtml.includes('t("invitedByLabel")'), "inviter still shown");
/* Handlers route descendants to descendant RPCs */
ok(auth.includes("WGSupa.deleteDescendantUser(m.membership_id)"), "delete rpc");
ok(auth.includes("WGSupa.setDescendantBlocked(m.membership_id,blocked)"), "block rpc");
ok(auth.includes("WGSupa.updateDescendantMember(m.membership_id,f"), "edit rpc");
ok(auth.includes("WGSupa.descendantMemberOrgs(m.membership_id)"), "orgs rpc");
ok(auth.includes("WGSupa.removeDescendantOrg(anchor.membership_id"), "remove org rpc");
ok(auth.includes('findMemberRow(btn.getAttribute("data-invite-member"))'),
  "send-invite autofill works for descendant");
for (const rpc of ["update_descendant_member", "delete_descendant_user",
                   "set_descendant_blocked", "descendant_member_orgs",
                   "remove_descendant_org"])
  ok(client.includes('"/rest/v1/rpc/' + rpc + '"'), "client " + rpc);
/* SQL permission: ancestor recursive + manager + owner, guards */
ok(sql.includes("create or replace function public.is_ancestor_of"), "ancestor helper");
ok(sql.includes("with recursive"), "recursive chain");
ok(sql.includes("m.invited_by_email"), "email chain survives deletion");
ok(sql.includes("create or replace function public.can_manage_descendant"),
  "permission helper");
ok(sql.includes("public.is_owner()"), "program manager");
ok(sql.includes("public.my_role(m.org_id) = 'manager'"), "org manager");
ok(sql.includes("public.is_ancestor_of(m.org_id, m.user_id)"), "ancestor");
ok(sql.includes("m.user_id <> auth.uid()"), "never self");
ok(sql.includes("p.platform_owner"), "never platform owner");
ok(sql.includes("m.role <> 'manager'"), "manager target owner only");
for (const fn of ["update_descendant_member", "delete_descendant_user",
                  "set_descendant_blocked", "descendant_member_orgs",
                  "remove_descendant_org", "org_members_below"])
  ok(sql.includes("function public." + fn), "sql " + fn);
ok(sql.includes("delete from auth.users where id = m.user_id"),
  "delete removes whole user");
ok(sql.includes("update public.profiles set blocked = p_blocked"),
  "account-level block");
ok(sql.includes("first_name text"), "members rpc returns name parts");
ok(sql.includes("blocked boolean"), "members rpc returns blocked");
ok(!sql.includes("public.shifts") && !sql.includes("group_members") &&
   !sql.includes("workspace_id") && !sql.includes("group_invites"),
  "no dropped table names");
ok(fs.readFileSync("index.html", "utf8").includes("Version 2.84"), "version");
ok(fs.readFileSync("sw.js", "utf8").includes("workhours-group-v123"), "cache");
console.log("descendant-actions", n, "ok");

"use strict";
/* ورژن 2.77: child = parent email + organization + child email.
   Delete + re-register same email into SAME org -> children and
   pending invitations return; different org -> they do not. */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const sql = fs.readFileSync(path.join(root,
  "supabase/preserve-invitee-links.sql"), "utf8");
const auth = fs.readFileSync(path.join(root, "auth.js"), "utf8");
const client = fs.readFileSync(path.join(root,
  "supabase-client.js"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
let n = 0;
function ok(c, m) { assert.ok(c, m); n++; }

/* Key columns + no cascade delete of links */
ok(sql.includes("add column if not exists inviter_email"),
  "parent email column");
ok(sql.includes("add column if not exists org_id uuid"),
  "organization column on link");
ok(sql.includes("invitee_links_parent_org_child_key") &&
   sql.includes("(lower(inviter_email), org_id, lower(email))"),
  "unique key parent email + org + child email");
ok(sql.includes("foreign key (inviter_id) references " +
   "public.profiles(id)\n  on delete set null"),
  "deleting parent keeps links");
ok(sql.includes("foreign key (invitee_id) references " +
   "public.profiles(id)\n  on delete set null"),
  "deleting child keeps his own links");
ok(!/invitee_links[\s\S]{0,200}on delete cascade/.test(sql),
  "no cascade on invitee_links");
ok(sql.includes("add column if not exists invited_by_email"),
  "invited_by_email preserved");

/* Claim: same email AND same organization only */
ok(sql.includes("create or replace function " +
   "public.claim_my_invitee_links()"), "claim RPC");
ok(sql.includes("lower(l.inviter_email) = v_email") &&
   sql.includes("m.user_id = auth.uid() and m.org_id = l.org_id"),
  "parent claim requires membership in same org");
ok(sql.includes("update public.invitations i") &&
   sql.includes("m.org_id = i.org_id"),
  "pending invitations return only in same org");
ok(sql.includes("lower(l.email) = v_email"),
  "re-registered child reconnects by child email");
ok(!sql.includes("public.records") && !sql.includes("public.rates"),
  "deleted records/rates never return");

/* List + accept claim first; org filter */
ok(sql.includes("perform public.claim_my_invitee_links();"),
  "claim runs in list/accept");
ok(sql.includes("me.org_id = l.org_id"),
  "list filtered to organizations parent belongs to");

/* App wiring + version */
ok(client.includes("claim_my_invitee_links"), "client claim RPC");
ok(auth.includes("WGSupa.claimMyInviteeLinks()"),
  "claim before loading invitees");
ok(app.includes("ورژن 2.77"), "version 2.68");
ok(sw.includes("workhours-group-v116"), "cache v107");

ok(!sql.split("\n").some(l => l.includes("public.shifts") &&
   !l.trim().startsWith("--")), "no shifts table reference");
ok(sql.includes("disable trigger user") &&
   sql.includes("enable trigger user"),
  "backfill runs with user triggers disabled");

/* Stale prototype triggers referencing dropped tables are dropped
   first, before any DDL/backfill can fire them. */
ok(sql.includes("pg_event_trigger") &&
   sql.includes("drop event trigger if exists"),
  "stale event triggers dropped");
ok(sql.includes("pg_trigger") && sql.includes("not t.tgisinternal") &&
   sql.includes("drop trigger if exists %I on %I.%I"),
  "stale user triggers dropped by lookup, auth included");
ok(sql.includes("shift_people"), "shift_people stale reference handled");
for (const dead of ["group_invites", "group_members",
                    "workspace_id"]) {
  ok(sql.includes(dead), dead + " stale reference handled");
}
ok(sql.includes("p.prosrc ~* pat") &&
   sql.includes("drop function if exists public.%I(%s) cascade"),
  "stale functions dropped by prosrc lookup");
ok(sql.includes("p.proname <> all (keep)") &&
   sql.includes("'accept_invitation'") &&
   sql.includes("'claim_my_invitee_links'"),
  "current repo functions never dropped");
ok(!sql.includes("rel.relname in ('invitee_links'"),
  "stale cleanup covers whole public schema, not listed tables");
for (const tbl of ["invitee_links", "invitations", "memberships",
                   "profiles", "user_emails"]) {
  ok(sql.includes("alter table public." + tbl +
     " disable trigger user"), "triggers disabled on " + tbl);
}
ok(sql.indexOf("drop event trigger") <
   sql.indexOf("add column if not exists blocked"),
  "stale-trigger cleanup runs before other DDL");

/* Stub-first: empty RLS-locked stubs for dropped names are created
   before stale cleanup, so keep-list/policy/view/default stale
   references stop erroring; stubs dropped at the end only if no
   stale reference remains, pre-existing tables never dropped. */
ok(sql.includes("_preserve_stubs") &&
   sql.includes("to_regclass('public.' || t) is null"),
  "stubs created only if missing");
for (const dead of ["shifts", "shift_people", "group_invites",
                    "group_members"]) {
  ok(sql.includes("'" + dead + "'"), dead + " stubbed");
}
ok(sql.includes("enable row level security") &&
   sql.includes("revoke all on public.%I from public, anon, authenticated"),
  "stubs RLS-locked and revoked");
ok(sql.indexOf("_preserve_stubs") <
   sql.indexOf("drop event trigger"),
  "stubs created before stale cleanup");
ok(sql.includes("left_refs = 0") &&
   sql.includes("drop table if exists public.%I") &&
   sql.includes("where created"),
  "stubs dropped only if created here and no stale refs remain");
ok(sql.includes("empty stub tables kept"),
  "stubs kept with notice if stale refs remain");
ok(sql.includes("'email_has_account'"),
  "email_has_account never dropped as stale");

/* Diagnostic is read-only and covers every object kind. */
const diag = fs.readFileSync(path.join(root,
  "supabase/diagnose-stale-objects.sql"), "utf8");
for (const kind of ["function", "trigger", "event trigger",
                    "policy", "view", "materialized view", "rule",
                    "check constraint", "column default / generated",
                    "index expression", "stub table present"]) {
  ok(diag.includes("'" + kind + "'"), "diagnostic lists " + kind);
}
ok(!/^\s*(create|drop|alter|update|delete|insert)\b/im.test(
     diag.split("\n").filter(l => !l.trim().startsWith("--"))
       .join("\n")),
  "diagnostic is read-only");

/* ورژن 2.77: invitee list scoped to the organization selected at
   the top; switching organization hides the other org's invitees;
   deleted-org links only in personal space. */
ok(auth.includes("m.membership_org_id===selOrg.id"),
  "list filtered to selected organization");
ok(auth.includes(": !m.membership_org_id"),
  "deleted-org links only with no organization selected");
ok(client.includes('String(email || "").toLowerCase() + "|" + (orgId || "")') &&
   client.includes('rowFor(email, i.org_id') &&
   client.includes('m.org_id,'),
  "fallback rows keyed per person per organization");

console.log("preserve-invitee-links: " + n + " passed");

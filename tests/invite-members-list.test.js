/* Davoud Dec 23: invitations tab shows the member list, each
   member with «ارسال دعوتنامه», so the manager can invite an
   existing member again (not only pending invitations). */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
let n = 0;
function ok(c, m) { if (!c) { console.error("FAIL:", m); process.exit(1); } n++; }
const auth = read("auth.js");
const dev = root.endsWith("-dev");
ok(auth.includes('orgTab==="invites"&&canInvite()?inviteMembersHtml()+myInviteesHtml()'),
   "members list inside invitations tab");
ok(auth.includes('id="inviteMembersCard"'), "members card in invitations");
ok(auth.includes('t("orgMembersTitle")'), "members title");
ok(auth.includes("function inviteMembersHtml()"), "invite members function");
ok(auth.includes("if(!canInvite()||isProgramManager()) return \"\";"),
   "program manager does not see organization members");
ok(auth.includes("orgMembersHtml(false,true)"), "invite-only member rows");
ok(auth.includes("!inviteOnly||m0.user_id!==meId"),
   "self excluded from resend list");
ok(auth.includes('memberListPage(inviteOnly?"inviteMembers":"orgMembers",norm)'),
   "own search/filter/page state");
ok(auth.includes("inviteMembers:{q:\"\",role:\"\",branch:\"\",inviter:\"\",shown:50}"),
   "invite members filter state");
const orgFn = auth.slice(auth.indexOf("function orgMembersHtml"),
                         auth.indexOf("function inviteMembersHtml"));
ok(orgFn.includes("inviteOnly&&canInvite()&&m.email"),
   "each listed member gets send-invitation when email exists");
ok(orgFn.includes('data-invite-member="'), "send invitation button");
ok(orgFn.includes('t("sendInvitationBtn")'), "send invitation label");
ok(orgFn.includes("data-remove-member")&&orgFn.includes("data-edit-member")&&orgFn.includes("data-block-member"),
   "invite list carries edit/block/delete (only members list)");
const handler = auth.slice(auth.indexOf("[data-invite-member]"),
                           auth.indexOf("[data-member-filter]"));
ok(handler.includes("var roles=inviteTargetRoles(o)"),
   "role clamped to roles this inviter may invite");
ok(handler.includes("d.emailMember=true;d.emailTick=false"),
   "existing member invitation email unticked by default");
ok(handler.includes('d.emailTickFor=String(d.email||"").trim().toLowerCase()'),
   "email tick bound to member email");
ok(handler.includes("showInviteForm()"), "opens invitation form");
ok(!handler.includes("sendInvite()") && !handler.includes("sendInvitationEmail"),
   "waits for manager to press send");
ok(read("index.html").includes(dev ? "DEV 2.73" : "Version 4.61"),
   "version bumped");
ok(read("sw.js").includes(dev ? "workhours-group-dev-v167" : "workhours-group-v295"),
   "cache bumped");
console.log("invite-members-list tests passed:", n);

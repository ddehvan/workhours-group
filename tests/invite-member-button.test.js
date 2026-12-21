/* ورژن 2.69: «ارسال دعوتنامه» beside each invitee auto-fills the
   invitation form, scrolls to it, and waits for ارسال (no auto-send). */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
let n = 0;
function ok(c, m) { if (!c) { console.error("FAIL:", m); process.exit(1); } n++; }
const auth = read("auth.js");
ok(auth.includes('data-invite-member="'), "button beside invitee");
ok(auth.includes('t("sendInvitationBtn")'), "button label key");
ok((auth.match(/sendInvitationBtn:"/g) || []).length === 14, "label in 14 languages");
ok(auth.includes("ارسال دعوتنامه"), "FA label");
const handler = auth.slice(auth.indexOf("[data-invite-member]"), auth.indexOf("[data-edit-member]"));
ok(handler.includes("d.name=memberName(m)"), "fills name");
ok(handler.includes("d.email=memberEmail(m)"), "fills email");
ok(handler.includes("d.role=m.role"), "fills role");
ok(handler.includes("d.branches="), "fills branch scope");
ok(handler.includes('orgTab="invites"'), "opens invites tab");
ok(handler.includes('getElementById("inviteFormSection")'), "scrolls to form");
ok(!handler.includes("sendInvite()") && !handler.includes("sendInvitationEmail"),
   "does not auto-send, waits for ارسال");
ok(auth.includes('id="inviteFormSection"'), "form section anchor");
ok(read("index.html").includes("Version 2.69"), "version 2.68");
ok(read("sw.js").includes("workhours-group-v108"), "cache v107");
console.log("invite-member-button tests passed:", n);

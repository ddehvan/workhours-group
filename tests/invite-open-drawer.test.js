/* Davoud Dec 23: ارسال دعوتنامه fills ارسال دعوت, opens its
   drawer and stands on it (scroll + focus), never auto-sends. */
const fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
let n=0;function ok(c,m){if(!c){console.error("FAIL:",m);process.exit(1);}n++;}
const auth=read("auth.js");
const helper=auth.slice(auth.indexOf("function showInviteForm"),auth.indexOf("function loadDraftIntoForm"));
ok(helper.includes('orgTab="invites"'),"opens invites tab");
ok(helper.includes("render()"),"renders filled form");
ok(helper.indexOf("render()")<helper.indexOf("openFoldAncestors(field)"),"opens drawer after render");
ok(helper.includes('getElementById("inviteName")'),"opens fold holding fields");
ok(helper.includes("summary.focus"),"focuses drawer");
ok(helper.includes('scrollIntoView({block:"start"'),"scrolls to drawer");
const handler=auth.slice(auth.indexOf("[data-invite-member]"),auth.indexOf("[data-edit-member]"));
ok(handler.includes("d.name=memberName(m)"),"fills name");
ok(handler.includes("d.email=memberEmail(m)"),"fills email");
ok(handler.includes("showInviteForm()"),"button opens drawer");
ok(!handler.includes("sendInvitationEmail"),"does not auto-send");
ok((auth.match(/showInviteForm\(\);/g)||[]).length===3,"draft/pending/member all open drawer");
console.log("invite-open-drawer tests passed:",n);

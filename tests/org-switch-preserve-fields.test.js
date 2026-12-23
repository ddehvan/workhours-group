/* Davoud Dec 23: invite fields filled (Amir), changing the
   organization at the top cleared them. Unsaved fields must
   survive an organization switch everywhere. */
const fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
let n=0;function ok(c,m){if(!c){console.error("FAIL:",m);process.exit(1);}n++;}
const ensure=auth.slice(auth.indexOf("function ensureInviteDraft"),auth.indexOf("function myProfileFields"));
ok(ensure.includes("keepName=inviteDraft.name"),"keeps typed invite name");
ok(ensure.includes("keepEmail=inviteDraft.email"),"keeps typed invite email");
ok(ensure.includes("name:keepName,email:keepEmail,role:keepRole"),"carries name/email/role to new org");
ok(ensure.includes("branches:null"),"branch scope resets for new org");
ok(ensure.includes('draftId:"",pendingEditId:""'),"draft/pending identity does not carry");
const sel=auth.slice(auth.indexOf("[data-select-org]"),auth.indexOf("[data-pin-org]"));
ok(sel.indexOf("syncInviteDraftFromDom()")<sel.indexOf("selectedOrgId=btn"),"syncs draft before switch");
ok(sel.includes("orgSwitchFields=captureFieldValues()"),"captures unsaved fields before switch");
const render=auth.slice(auth.indexOf("function render()"),auth.indexOf("function bind()"));
ok(render.includes("applyFieldValues(osf,{})"),"restores fields after new org renders");
const cap=auth.slice(auth.indexOf("function captureFieldValues"),auth.indexOf("function applyFieldValues"));
ok(cap.includes('type === "password" || type === "file"'),"passwords/files never captured");
ok(cap.includes('"inviteTemplate"'),"per-org invite template not carried");
ok(auth.includes("var fields = captureFieldValues();"),"update snapshot reuses capture");
ok(auth.includes("applyFieldValues(updateRestore.fields"),"update restore reuses apply");
console.log("org-switch-preserve-fields tests passed:",n);

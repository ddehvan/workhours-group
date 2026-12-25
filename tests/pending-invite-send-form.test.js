"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
function body(name){const i=auth.indexOf("function "+name+"(");assert.ok(i>=0,name);const j=auth.indexOf("\n  function ",i+10);return auth.slice(i,j<0?undefined:j);}
const load=body("loadPendingIntoForm"),send=body("sendInvite");
ok(auth.includes('data-send-pending="'),"pending send button");
ok(auth.includes('t("sendInvitationBtn")'),"send invitation label");
ok((auth.match(/sendInvitationBtn:"/g)||[]).length===14,"label in 14 languages");
ok(auth.includes("ارسال دعوتنامه"),"Persian label");
ok(!auth.includes("data-email-invite"),"no direct-email pending button");
ok(!auth.includes("WGSupa.sendInvitationEmail(inv.id"),"pending row never emails directly");
const handler=auth.slice(auth.indexOf('querySelectorAll("[data-send-pending]")'),auth.indexOf('querySelectorAll("[data-send-pending]")')+600);
ok(handler.includes('x.status==="pending"'),"only pending invitation");
ok(handler.includes("!canInvite()"),"permission guard");
ok(handler.includes("loadPendingIntoForm(inv,true)"),"fills form in send mode");
ok(!handler.includes("sendInvite()")&&!handler.includes("sendInvitationEmail"),"waits for form send");
["invitee_name","inv.email","inv.role","memberBranchIds(inv)","inv.org_id","inv.language"].forEach(x=>ok(load.includes(x),"fills "+x));
ok(load.includes("d.pendingSendMode=!!sendMode"),"send mode stored");
ok(load.includes("d.emailTick=false"),"existing-account email tick default preserved");
ok(load.includes("showInviteForm()"),"opens and scrolls to form");
ok(auth.includes('d.pendingSendMode?"pendingSentNote":"pendingEditNote"'),"send/edit notes differ");
ok(auth.includes('(d.pendingEditId&&!d.pendingSendMode)'),"email tick shown in send mode");
ok(auth.includes('d.pendingEditId&&!d.pendingSendMode)?"saveInviteEdit"'),"form button sends in send mode");
ok(send.includes("var wantEmail=tickEl?tickEl.checked:emailChanged"),"tick governs; edit resends only on email change");
ok(send.includes("WGSupa.updateInvitation(d.draftId||d.pendingEditId||existingPending.id,row)"),"same pending invitation reused");
ok((auth.match(/pendingSendMode=false/g)||[]).length>=6,"send mode cleared on reset/cancel/complete");
console.log("pending-invite-send-form tests passed:",n);

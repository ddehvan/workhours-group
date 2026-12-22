"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
function body(name){const i=auth.indexOf("function "+name+"(");assert.ok(i>=0,name);const j=auth.indexOf("\n  function ",i+10);return auth.slice(i,j<0?undefined:j);}
const load=body("loadPendingIntoForm"),send=body("sendInvite");
ok(auth.includes('data-edit-pending'),"pending edit button");
ok(auth.includes('t("editPending")'),"edit label");
ok(load.includes('inv.status!=="pending"'),"only pending");
["invitee_name","inv.email","inv.role","memberBranchIds(inv)","inv.org_id","inv.language"].forEach(x=>ok(load.includes(x),"loads "+x));
ok(auth.includes('d.pendingEditId?"saveInviteEdit"'),"save button");
ok(auth.includes('id="invitePendingEditCancel"'),"cancel edit");
ok(send.includes('WGSupa.updateInvitation(d.draftId||d.pendingEditId,row)'),"updates same invitation");
ok(send.includes('status:"pending"'),"stays pending");
ok(send.includes('emailChanged=wasPending'),"detects email change");
ok(send.includes('var wantEmail=wasDraft||emailChanged'),"resends only when email changed");
ok(send.includes('wasPending&&!emailChanged&&d.pendingExpiresAt'),"preserves expiry if email unchanged");
ok(send.includes('return loadOrgData();'),"refreshes after save");
["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"].forEach(l=>ok(new RegExp(l+":\\{draftInvites:[\\s\\S]*?editPending:").test(auth),"strings "+l));
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 3.08"),"version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v147"),"cache");
console.log("pending-invite-edit tests passed:",n);

"use strict";
/* ورژن 3.14: invitation draft flow (Davoud Dec 21). */
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
const client=fs.readFileSync(path.join(root,"supabase-client.js"),"utf8");
const sql=fs.readFileSync(path.join(root,"supabase/invitation-drafts.sql"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
function body(src,name){const i=src.indexOf("function "+name+"(");assert.ok(i>=0,name);const j=src.indexOf("\n  function ",i+10);return src.slice(i,j<0?undefined:j);}
const create=body(auth,"createOrg"),send=body(auth,"sendInvite"),mine=body(auth,"myInviteesHtml");
ok(create.includes('{ status: "draft", name: mgrName, language: draftLang }'),"org create makes draft");
ok(!create.includes("sendInvitationEmail"),"org create sends no email");
ok(auth.includes('id="newOrgMgrName"'),"manager name prefill field");
ok(auth.includes('t("managerDraftNote")'),"create form explains draft");
ok(auth.includes('data-edit-draft'),"draft edit button");
ok(auth.includes('data-cancel-draft'),"draft cancel button");
ok(auth.includes('choiceHtml("inviteOrg"'),"draft organization editable");
ok(auth.includes('t("inviteLangDefaultNote")'),"language default explained");
ok(auth.includes('inviteTemplateLang'),"org template language is default source");
ok(!auth.includes('/berre/i.test(o.name'),"no Berre language hardcode");
ok(send.includes('status:"pending"'),"send moves draft to pending");
ok(send.includes('WGSupa.updateInvitation(d.draftId||d.pendingEditId,row)'),"send updates draft row");
ok(send.includes('WGSupa.sendInvitationEmail(row.id'),"send emails after pending");
ok(send.indexOf('status:"pending"')<send.indexOf('WGSupa.sendInvitationEmail'),"pending before email");
ok(mine.includes('filter(function(m){return !!m.user_id&&(!isProgramManager()||m.role==="manager");})'),"invitees registered only");
ok(auth.includes('i.status==="draft"'),"draft list separate");
ok(auth.includes('i.status==="pending"'),"pending list separate");
ok(client.includes('updateInvitation:'),"client updates draft");
ok(client.includes('if (row.status === "draft") throw e;'),"draft never silently pending pre-SQL");
ok(sql.includes("'draft'"),"SQL allows draft status");
ok(sql.includes("invitee_name"),"SQL stores name");
ok(sql.includes("language text"),"SQL stores language");
ok(sql.includes("new.status = 'draft'"),"draft creates no invitee link");
ok(!sql.includes("--"),"SQL copy-safe no comments");
ok(Math.max.apply(null,sql.split("\n").map(x=>x.length))<=38,"SQL short lines");
["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"].forEach(l=>{
  ok(new RegExp(l+":\\{draftInvites:").test(auth),"draft strings "+l);
});
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 3.74"),"version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v213"),"cache");
console.log("invitation-drafts tests passed:",n);

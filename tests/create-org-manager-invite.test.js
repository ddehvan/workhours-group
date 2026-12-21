"use strict";
/* ورژن 2.88: manager invitation created with the organization must
   show in دعوت‌ها pending (Davoud Dec 21: «مجموعه را ایجاد کردم ولی
   در تب دعوت ها چیزی نشان نمیدهد»). */
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
const client=fs.readFileSync(path.join(root,"supabase-client.js"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
function body(src,name){
  const i=src.indexOf("function "+name+"(");
  assert.ok(i>=0,name+" exists");
  const j=src.indexOf("\n  function ",i+10);
  return src.slice(i,j<0?undefined:j);
}
const create=body(auth,"createOrg");
ok(create.includes('t("managerInviteSelf")'),"own manager email is not silently skipped");
ok(create.indexOf('t("managerInviteSelf")')<create.indexOf("WGSupa.createOrganization"),
  "self-email check happens before creating anything");
ok(create.includes('WGSupa.invite(org.id, mgr, "manager", null, null,'),"manager draft invitation created");
ok(create.includes('{ status: "draft", name: mgrName, language: draftLang }'),"draft fields prefilled");
ok(create.includes("if (!row || !row.id)"),"invite result is verified, not assumed");
ok(!create.includes("WGSupa.sendInvitationEmail"),"manager draft is not emailed on organization create");
ok(create.includes("loadDraftIntoForm(inv)"),"draft opens prefilled for edit before send");
ok(create.includes('orgTab = "invites"'),"lands on دعوت‌ها after create with manager email");
ok(create.includes('t("managerInviteSaved")'),"message names the draft manager invitation");
ok(create.includes("if (createdOrg) return loadSpaces()"),"invite failure still reloads created org");
ok(auth.includes("i.invited_by_email"),"pending list also matches inviter email (parent link)");
ok(client.includes("invited_by_email.eq."),"pending query also matches inviter email");
ok(client.includes("invited_by_email: String((api.user()"),"invite row stores inviter email");
["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"].forEach(function(l){
  const m=auth.match(new RegExp(l+":\\{managerInviteSelf:"));
  ok(!!m,"managerInviteSelf in "+l);
});
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 2.88"),"version");
ok(fs.readFileSync(path.join(root,"app.js"),"utf8").includes('version:"ورژن 2.88"'),"FA ورژن");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v127"),"cache v107");
console.log("create-org-manager-invite tests passed:",n);

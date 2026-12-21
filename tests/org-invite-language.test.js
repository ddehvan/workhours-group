"use strict";
/* ورژن 2.70: invitation language/template separate per organization. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
ok(!auth.includes('/berre/i.test(o.name'),"no Berre Turkish hardcode");
ok(!auth.includes("Berre defaults to Turkish"),"note has no Berre default");
ok(auth.includes("mySettingsOf(o).inviteTemplateLang"),"saved language read for this org");
ok(auth.includes("o.payroll_rules.inviteTemplateLang"),"org seed language read");
ok(auth.includes('WGInvite.LANGUAGES.indexOf(lang())>=0 ? lang() : "en"'),"new org defaults current app language");
ok(auth.includes("{inviteTemplateLang:newOrgLang}"),"new org saves its own language");
ok(auth.includes("function applyOrgInviteLang(d,o,override)"),"target org language applied");
ok(auth.includes("d.texts={};"),"previous org template cleared");
ok(auth.includes("applyOrgInviteLang(dd,orgById(dd.orgChoiceId)||oo)"),"draft org switch reloads language");
ok(auth.includes("applyOrgInviteLang(d,orgById(d.orgChoiceId)||o,inv.language)"),"draft edit uses its org language");
ok(auth.includes("inviteTemplateFor(target,sd.lang)"),"send language uses target org template");
ok(auth.includes("settingsLang"),"settings language separate from send draft");
ok(auth.includes("saveMySettings(o,{inviteTemplates:templates,inviteTemplateLang:d.settingsLang})"),"save keyed to selected org");
ok(auth.includes("inviteSubject(orgById(inv.org_id)||o,inv.language)"),"resend subject uses invitation org/language");
ok(auth.includes("language:d.lang"),"send stores chosen language");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 2.70"),"version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v109"),"cache");
console.log("org-invite-language tests passed:",n);

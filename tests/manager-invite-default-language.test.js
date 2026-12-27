"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,".."),dev=root.includes("workhours-group-dev");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const auth=read("auth.js"),client=read("supabase-client.js"),sql=read("supabase/report-photo-language.sql");
let n=0;function ok(c,m){assert.ok(c,m);n++}
// Organization shared default, program-manager forms
ok(auth.includes('hybridChoiceHtml("newOrgLanguage"'),"create org shared selector");
ok(auth.includes('hybridChoiceHtml("editOrgLanguage-"'),"edit org shared selector");
ok(auth.includes('{sharedLanguage:newOrgLang,organizationLanguage:newOrgLang,inviteTemplateLang:newOrgLang}'),"create saves shared");
ok(auth.includes('{sharedLanguage:orgLang,organizationLanguage:orgLang,inviteTemplateLang:orgLang}'),"edit saves shared");
for(const k of ["orgLanguage:","orgLanguageNote:","branchLanguage:","branchLanguageNote:","branchLanguageInherited:","inviteDefaultManagerNote:","inviteLangDefaultNote:"])
  ok((auth.match(new RegExp(k,"g"))||[]).length>=14,k+" 14 languages");
// Branch inheritance/explicit
ok(auth.includes('hybridChoiceHtml("branchDefaultLanguage"'),"branch selector in definitions form");
ok(auth.includes('e.default_language||""'),"inherited branch shows inherited option");
ok(auth.includes('t("branchLanguageInherited")+" ("+WGInvite.languageLabel'),"inherited option shows org language");
ok(auth.includes('default_language:WGInvite.LANGUAGES.indexOf(branchLang)>=0?branchLang:null'),"explicit stored, inherited null");
ok(auth.includes('function branchLanguageFor(branch,o)'),"branch effective helper");
ok(auth.includes('return orgLanguage(o);'),"null branch inherits current org");
// No per-employee selector/save
ok(!auth.includes('memberEditReportPhotoLanguage'),"no employee selector");
ok(!auth.includes('setMemberReportPhotoLanguage'),"no employee save");
ok(!client.includes('set_member_report_photo_language'),"no employee RPC client");
// Photo uses selected branch
ok(auth.includes('function sharedLanguageForClock(o,branchId)'),"clock shared helper");
ok(auth.includes('var photoLang=sharedLanguageForClock(o,branchId);'),"stamp selected branch");
ok(auth.includes('personalSettings().photoLang || "en"'),"legacy only fallback");
// Invite default hierarchy/manual override
ok(auth.includes('function defaultInviteLang(o,branchIds)'),"invite branch-aware default");
ok(auth.includes('branchIds.length===1'),"exactly one branch");
ok(auth.includes('var scope=myBranchScope();'),"scoped sender");
ok(auth.includes('sd.langTouched=true'),"manual sender override");
ok(auth.includes('if(!idd.langTouched)'),"branch change respects manual");
ok(auth.includes('applyOrgInviteLang(idd,orgById(idd.orgChoiceId)||io,null,idd.branches)'),"branch change updates default");
ok(auth.includes('applyOrgInviteLang(d,orgById(d.orgChoiceId)||o,inv.language)'),"saved draft/pending language preserved");
ok(auth.includes('hybridChoiceHtml("inviteSendLang",inviteLangOptions(),d.lang'),"sender selector shown");
// Template settings text only, no org default editing
ok(auth.includes('id="inviteTemplateSettings"')&&auth.includes('inviteMessageHtml(o)'),"template settings reachable");
ok(auth.includes('id="inviteTemplate"'),"template text editor");
ok(!auth.includes('applyOrgInviteLang(d,o,d.settingsLang)'),"template save does not set default");
ok(!auth.includes('inviteTemplateLang:d.settingsLang'),"template save does not store default");
// SQL server enforcement/final model
ok(sql.includes('add column if not exists default_language text'),"branch column");
ok(sql.includes('branches_default_language_check'),"branch language check");
ok(sql.includes('organizations_guard_shared_language'),"org guard");
ok(sql.includes('public.is_owner()'),"program manager org guard");
ok(sql.includes('can_edit_branch_language'),"branch editor guard");
ok(sql.includes("caller.role = 'manager'"),"org manager branch guard");
ok(sql.includes("'manage_branches'"),"authorized branch editor");
ok(sql.includes('branches_guard_default_language'),"branch trigger");
ok(sql.includes("settings - 'inviteTemplateLang'"),"template RPC removes default copy");
ok(sql.includes('drop column if exists report_photo_language'),"obsolete employee column removed");
ok(!sql.includes('add column if not exists report_photo_language'),"no obsolete employee column added");
ok(read("index.html").includes(dev?"DEV 3.53":"Version 5.44"),"version");
ok(read("sw.js").includes(dev?"workhours-group-dev-v247":"workhours-group-v378"),"cache");
console.log("shared-language-hierarchy tests passed:",n);

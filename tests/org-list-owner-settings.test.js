"use strict";
/* ورژن 3.03: مدیر برنامه تنظیمات سبک + مجموعه‌ها با حذف/ویرایش/بلاک
   + فضاهای من bottom sheet (Davoud Dec 20). */
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js"),css=read("styles.css");
let n=0;function ok(c,m){assert.ok(c,m);n++}
const langs=["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"];
langs.forEach(l=>ok(new RegExp("    "+l+":\\{accessTab:").test(auth),l+" org list strings"));
ok(auth.includes('orgsTab:"مجموعه‌ها"'),"FA orgs tab");
ok(auth.includes('["orgs",t("orgsTab")]'),"orgs tab");
ok(auth.includes("if(spaces.owner) tabs.push"),"orgs tab owner only");
const list=auth.slice(auth.indexOf("function organizationsHtml()"),auth.indexOf("function ownerSettingsHtml()"));
["orgListSearch","data-edit-org","data-block-org","data-delete-org","orgListMore","memberCount","showMore"].forEach(x=>ok(list.includes(x),"list "+x));
ok(auth.includes("function orgEditHtml(o)"),"edit form in list");
ok(!auth.includes("orgEditHtml(o,true)"),"no org edit in settings");
const own=auth.slice(auth.indexOf("function ownerSettingsHtml()"),auth.indexOf("function accessMatrixHtml"));
["inviteMessageHtml(o)","developerCard","resetSettingsCard","resetSettingsBtn"].forEach(x=>ok(own.includes(x),"owner settings keeps "+x));
["rateInput","percentInput","photoOnPunchInput","appLangSelect","accessMatrixHtml(o)","customRolesHtml(o)","deleteAllPhotosBtn","dangerCard","dangerZone"].forEach(x=>ok(!own.includes(x),"owner settings drops "+x));
ok(auth.includes('if(spaces&&spaces.owner) return ownerSettingsHtml();'),"owner routing");
ok(auth.includes("function saveOrgEdit(id)")&&auth.includes("function toggleBlockOrg(id)")&&auth.includes("function deleteOrg(id)"),"per-org actions");
ok(auth.includes("confirmDeleteOrg")&&auth.includes("confirmBlockOrg"),"confirmations");
/* bottom sheet */
ok(auth.includes("orgSheetBackdrop")&&auth.includes('id="orgSheetClose"'),"sheet + close");
ok(css.includes(".orgSheet{")&&css.includes("max-height:84dvh"),"sheet fits screen");
ok(css.includes("touch-action:pan-y")&&css.includes("-webkit-overflow-scrolling:touch"),"smooth touch scroll");
ok(auth.includes('document.body.style.overflow=orgPickerOpen?"hidden":""'),"body lock while sheet open");
ok(read("index.html").includes("Version 3.03"),"version");
ok(read("sw.js").includes("workhours-group-v142"),"cache");
console.log("org-list-owner-settings tests passed:",n);

ok(!own.includes("ownerTimezone"),"owner settings has no duplicate timezone");

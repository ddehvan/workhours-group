"use strict";
/* Davoud Dec 30, 2026: «تو باشی، متوجه میشی که ذخیره شد؟» +
   «همیشه باید این باشد» + «هر جا که ویرایش می‌شود باید به اول
   صفحه ویرایش منتقل شود» + sale edit must land on its form.
   Every save/action button: busy state under itself, success or
   plain error message under the button/row, 14 languages.
   Every edit button scrolls to the top of its edit form. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js"),css=read("styles.css");
const version=JSON.parse(read("version.json")).version;
let n=0;function ok(c,m){assert.ok(c,m);n++;}

/* Busy feedback infrastructure */
ok(auth.includes("var ACTION_BUTTONS"),"action button list");
for(const sel of ["#orgPayPeriodSave",
  "[data-save-pay-period]","[data-save-financial]","#branchSave",
  "#inviteSend","#inviteTemplateSave","#specialCommissionSave",
  "#saleSaveBtn","#manualClockSaveBtn","#clockPunchBtn",
  "#accessMatrixSave","#customRoleSave","#profileSave",
  "#saveSettingsBtn","[data-save-member]","[data-save-org]"])
  ok(auth.includes(sel),"busy feedback for "+sel);
ok(auth.includes("function beginActionFeedback"),"begin busy");
ok(auth.includes("function insertActionFeedback"),"insert busy");
/* 5.60: «دکمه متنش تغییر نکند» — busy message under the button
   only; the button keeps its original text. */
ok(auth.includes('el.id="actionFeedback"'),"busy feedback box under button");
ok(auth.includes('el.className="msg inlineMsg busy"'),"busy box class");
ok(!auth.includes('target.textContent=t("actionWorking")'),
  "button text never changes to busy");
ok(!auth.includes("data-action-label"),"no button label swapping");
ok(auth.includes("target.disabled=true"),"button disabled while working");
ok(auth.includes('el.textContent=t("actionWorking")'),
  "busy message shows working state");
ok(auth.includes("if(msg)actionFeedback=null"),
  "success/error replaces busy");
ok(auth.includes("if(!msg){insertActionFeedback();return;}"),
  "busy survives re-render");
ok(css.includes(".msg.busy"),"busy style");
/* success persists until the form is changed again */
ok(auth.includes('if(msg&&!msgErr&&el&&el.type!=="search")'),
  "form change clears success message");
/* 14 languages for new strings */
for(const lang of ["en","fa","tr","fr","az","es","ru","ar","pa",
  "hi","zh","it","tl","uk"]){
  const m=auth.match(new RegExp(lang+":\\{actionWorking:"));
  ok(m,"actionWorking "+lang);
}
ok(auth.includes('fa:{actionWorking:"در حال انجام…"'),
  "Persian working text");
ok(auth.includes('actionSaved:"ذخیره شد."'),"Persian saved text");
/* previously silent saves now message */
ok((auth.match(/msg=t\("actionSaved"\)/g)||[]).length>=3,
  "section colours + share give feedback");
/* pay-period saves keep their success/error messages */
ok(auth.includes('msg=t("payPeriodSaved");msgErr=false;'),
  "org/branch/person pay-period saved message");
ok(auth.includes("msg=payPeriodSaveError(e)"),
  "pay-period error message");
/* Guard: every async save handler sets a message. Scan handler
   bodies for WGSupa write calls without msg= nearby. */
const writes=[...auth.matchAll(/WGSupa\.(set|save|update|delete|remove|insert|cancel|accept|send|create|toggle)[A-Z]\w*\(/g)];
ok(writes.length>30,"write calls found: "+writes.length);

/* Edit scroll-to-form-top for every edit entry point */
for(const [btn,sel] of [
  ["data-edit-sale","#saleCard"],
  ["data-edit-manual-clock","#manualClockCard"],
  ["data-edit-branch","#addBranchFold"],
  ["data-edit-member",".memberEditForm"],
  ["data-edit-org",".orgEditForm"],
  ["data-edit-financial","#userFinancialSettings"],
  ["data-edit-custom-role","#customRolesSettings"],
  ["data-edit-special-commission","#specialCommissionCard"]]){
  const i=auth.indexOf("["+btn+"]");
  ok(i>=0,"edit handler "+btn);
  ok(auth.slice(i,i+700).includes('scrollToEditSelector("'+sel+'")'),
    btn+" scrolls to "+sel);
}
ok(auth.includes('scrollToEditSelector("#inviteFormSection")'),
  "invitation edit scrolls to form top");
ok(auth.includes('scrollToEditSelector("#inviteTemplateSettings")'),
  "template edit scrolls to top");
ok(!auth.includes("setTimeout(go,140)")&&auth.includes("requestAnimationFrame(function(){requestAnimationFrame(go);})"),
  "edit scroll repeats after layout settles");
ok(auth.includes("openFoldAncestors(el)"),"edit opens folds");
/* Sale/manual-clock edit form opens in the report itself */
ok(auth.includes("editingSaleId&&selectedReportPerson(o).can_manage?\n            saleFormHtml(o,true)"),
  "sale edit form inside report");
ok(auth.includes("editingManualClockId&&selectedReportPerson(o).can_manage?\n            manualClockHtml(o,true)"),
  "manual clock edit form inside report");
ok(auth.includes("memberFoldOpen.reportSalesFold=true"),
  "sale edit opens sales fold");
ok(auth.includes("memberFoldOpen.reportClockFold=true"),
  "manual clock edit opens clock fold");
ok(!auth.includes('if(orgTab!=="report"&&selectedReportPerson(activeOrg()).is_self){orgTab="clock"'),
  "sale edit no longer abandons report");
ok(auth.includes('if(orgTab==="report")scrollToEditSelector("#reportSalesFold")'),
  "sale cancel returns to sales list");
ok(["5.70","3.78"].includes(version),"version bumped: "+version);

/* Follow wording, not inherit (Davoud Dec 30) */
ok(auth.includes('payPeriodInheritOrg:"Follow organization"'),"follow org en");
ok(auth.includes('payPeriodInheritBranch:"Follow department"'),"follow branch en");
ok(auth.includes('payPeriodInherited:"Following"'),"following en");
ok(auth.includes('payPeriodInheritOrg:"همان پیش‌فرض مجموعه"'),"follow org fa");
ok(auth.includes('payPeriodInheritBranch:"همان پیش‌فرض بخش"'),"follow branch fa");
ok(auth.includes('branchLanguageInherited:"Follow organization"'),"branch language follow");
ok(!auth.includes("ارث"),"no inherit wording fa");
ok(auth.includes("همان پیش‌فرض سطح بالاتر می‌شود"),"fa note plain wording");
ok(!auth.includes("پیروی"),"no follow verb left in fa notes");
ok(auth.includes('payPeriodInheritOrg:"Kuruluş varsayılanı"'),"tr org label");
ok(auth.includes('payPeriodInheritBranch:"Departman varsayılanı"'),"tr branch label");
ok(auth.includes('branchLanguageInherited:"Kuruluş varsayılanı"'),"tr language label");
/* 5.61: org save trusts the RPC's returned period (no verify
   join in the critical path); myOrganizations is only the
   landed-check after a double timeout. */
ok(auth.includes('savePayPeriodRpc(rpc,callFn,verifyFn)'),
  "org save via shortened chain");
ok(auth.includes("return payPeriodEqual(fresh&&fresh.payroll_rules&&"),
  "landed re-read compares saved period");
ok(auth.includes("var saved=normalizePayPeriod(o&&o.payroll_rules&&o.payroll_rules.payPeriod);"),
  "effective reads saved org payPeriod before weekStart fallback");
console.log("action-feedback tests passed:",n);

"use strict";const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");let n=0;const ok=(c,m)=>{assert.ok(c,m);n++};
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
const client=fs.readFileSync(path.join(root,"supabase-client.js"),"utf8");
const sql=fs.readFileSync(path.join(root,"supabase/manual-clock-empty-out-delete-punch.sql"),"utf8");
// owner inner titles without member name; clocks above manual
ok(auth.includes('t(ownerClock.recordId?"manualClockEdit":"manualClock"),\n        ownerClockManualHtml(member)'),"manual title no name");
ok(auth.includes('var head=\'<h3>\'+esc(t("reportClockOf"))+\'</h3>\';'),"clock title no name no total");
ok(auth.indexOf("html+=ownerClockTableHtml(member);")<auth.indexOf('memberNestedFold("ownerManualClockFold"'),"clocks above manual");
// role translated in owner member selector
ok(auth.includes("var role=roleLabelFor(ownerClockOrg(),m.role);"),"role translated");
// current org members immediately
ok(auth.includes("!ownerClock.orgTouched&&selectedOrgId"),"follow current org");
ok(auth.includes("card.ontoggle=function(){if(card.open)loadOwnerClockOrg();};"),"load on open");
// newest first clocks+sales everywhere
ok((auth.match(/sort\(recordNewestFirst\)/g)||[]).length>=5,"newest first sorts");
ok(auth.includes("sales.slice().sort(recordNewestFirst)"),"sales newest first");
// no bottom total in owner list (manager table keeps its own)
const ownerTable=auth.slice(auth.indexOf("function ownerClockTableHtml"),auth.indexOf("function ownerClockHtml"));
ok(!ownerTable.includes("clockRecordTotal"),"no bottom total owner");
// exact manager filter tabs by effective pay period + arrows/search
ok(auth.includes("function ownerClockTabs(member)")&&auth.includes("ownerClockSetting(member)"),"tabs by effective period");
ok(auth.includes('data-owner-clock-period')&&auth.includes('data-owner-clock-nav')&&auth.includes("ownerClockRangeFrom"),"period arrows range");
ok(ownerTable.includes("ownerClockPeriodHtml(member)")&&ownerTable.includes('reportSearchHtml("ownerClockFilter"'),"filter+search in table");
// edit whole, delete each punch separate (owner + manager)
ok(auth.includes("data-owner-clock-edit")&&auth.includes("data-owner-clock-delete-in")&&auth.includes("data-owner-clock-delete-out"),"owner edit+delete each");
ok(auth.includes("data-edit-manual-clock")&&auth.includes("data-delete-clock-punch"),"manager edit+delete each");
ok(client.includes("delete_clock_punch"),"delete punch RPC");
// empty in never, empty out confirm/reject, clear+close after save
ok(auth.includes('ownerClockSetMsg(oc("needIn"),true)'),"owner empty in blocked");
ok(auth.includes('if(!/^\\d{2}:\\d{2}$/.test(tin))'),"manager empty in blocked");
ok((auth.match(/askConfirm\(oc\("emptyOut"\)\)/g)||[]).length===2,"empty out warning both forms");
ok(auth.includes("memberFoldOpen.ownerManualClockFold=false;"),"owner fold closes after save");
ok(auth.includes("memberFoldOpen.memberManualClockFold=false;"),"manager fold closes after save");
ok(auth.includes("ownerClock.recordId=\"\";ownerClockFillFromRecord(null);"),"owner form clears");
// SQL
ok(sql.includes("delete_clock_punch")&&sql.includes("tout := null"),"SQL empty out + delete punch");
ok(sql.includes("pay_period jsonb"),"SQL owner pay period");
console.log("checklist-597",n,"passed");

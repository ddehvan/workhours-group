"use strict";
/* ورژن 3.14: بخش‌ها و گزارش برای کاربر عادی پنهان، ساعت ورود/خروج
   اصلی، عکس دو دوربینه، عکس/موقعیت پیش‌فرض فعال و تحت کنترل
   مدیر یا شخص دارای دسترسی ویرایش کاربر. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js"),client=read("supabase-client.js"),
  settings=read("personal-settings.js"),sql=read("supabase/clock-punch.sql"),
  schema=read("supabase/schema.sql"),setup=read("supabase/setup.sql");
let n=0;function ok(c,m){assert.ok(c,m);n++}
ok(read("index.html").includes("Version 3.63"),"version");
ok(auth.includes("clockTableHtml(o)")&&auth.includes("clockWeekly")&&auth.includes("clockBiweekly")&&auth.includes("clockMonthly"),"own clock table weekly biweekly monthly");
ok(client.includes("myClockTable: function"),"own clock table client");
ok(auth.includes("data-clock-view")&&auth.includes("data-clock-period"),"clock table view navigation");
ok(read("sw.js").includes("workhours-group-v202"),"cache");
ok(auth.includes('myPermsOf(o).view_branches||myPermsOf(o).manage_branches'),
  "branches view/access permission");
ok(auth.includes('if(canSeeBranches()) tabs.push(["branches",t("branches")])'),
  "branches tab gated");
ok(auth.includes('orgTab==="branches"&&!canSeeBranches()'),
  "stored branches tab gated");
ok(auth.includes('function canSeeReports()')&&
  auth.includes('myPermsOf(o).view_reports||myPermsOf(o).export_payroll'),
  "report permission");
ok(auth.includes('var showReport=canSeeReports()')&&
  auth.includes('(showReport?\'<label class="f">\'+esc(ps("photoLang"))'),
  "report language hidden without report permission");
ok(auth.includes('if(orgTab==="report"&&o&&canClock()) return payReportHtml(o)'),
  "own report tab, org report language still gated");
ok(!auth.includes('tabs.push(["clock"')&&auth.includes('tabs.push(["report",t("myPayReport")])'),
  "no clock tab, report tab");
ok(auth.indexOf('tabs.push(["report"')<auth.indexOf('tabs.push(["invites"'),
  "report tab first");
ok(auth.includes('orgTab="report"'),"report default/acceptance");
ok(auth.includes('id="clockPunchBtn"')&&auth.includes('t("todayTotal")'),
  "today status and punch button");
ok(auth.includes('clockQueue()')&&auth.includes('pendingSync'),
  "offline pending queue");
ok(client.includes('myClockRecords: function')&&
  client.includes('clockPunch: function')&&
  client.includes('uploadClockPhoto: function'),
  "Supabase clock client");
ok(auth.includes('cameraStream("environment")')&&
  auth.includes('cameraStream("user")'),
  "dual camera attempt");
ok(auth.includes('return [rearCanvas,null]'),
  "sequential/front fallback keeps rear");
ok(auth.includes('var iw=Math.round(w*0.28)')&&
  auth.includes('var ix=w-iw-16,iy=h-ih-58'),
  "front selfie small bottom-right");
ok(auth.includes('catch(function(){return [null,null];})'),
  "camera failure returns no photo");
ok(!sql.includes("photo_required"),"photo never blocks clock in SQL");
ok(auth.includes('var wantPhoto=m.photo_policy!=="off"')&&
  auth.includes('var wantLoc=m.location_policy!=="off"'),
  "photo/location from employee policy only");
ok(!auth.includes('photoOnPunchInput')&&!auth.includes('locationOnPunchInput'),
  "user photo/location toggles gone");
ok(!settings.includes('photoOnPunch')&&!settings.includes('locationOnPunch'),
  "settings photo/location keys gone");
ok(!auth.includes('savePhotoInAppInput')&&!settings.includes('savePhotoInApp'),
  "save in app toggle gone, always enabled");
ok(!auth.includes('savePhotoToGallery')&&!settings.includes('savePhotoToGallery')&&
  !settings.includes('ذخیره عکس در گالری'),
  "gallery setting gone");
ok(!auth.includes('deleteAllPhotosBtn')&&!client.includes('clearMyPhotos')&&
  !settings.includes('deleteAllPhotos'),
  "delete all photos gone");
ok(auth.includes('function canEditUsers()')&&
  auth.includes('myPermsOf(o).manage_members'),
  "user-edit permitted person");
ok(auth.includes('clockPolicyHtml(m,"access")')&&
  auth.includes('clockPolicyHtml(m,"memberEdit")'),
  "photo/location in access and user edit");
ok(client.includes('setMemberClockPolicies: function')&&
  client.includes('memberClockPolicies: function'),
  "clock policy client");
ok(sql.includes("alter column photo_policy")&&
  sql.includes("set default 'required'")&&
  sql.includes("where photo_policy='optional'")&&
  sql.includes("where location_policy='optional'"),
  "photo/location default active");
ok(sql.includes('public.can_set_clock_policies')&&
  sql.includes("'manage_members'")&&
  sql.includes("'manage_access'")&&
  sql.includes('public.can_manage_descendant'),
  "manager/permitted policy server gate");
ok(sql.includes('public.set_member_clock_policies')&&
  sql.includes('memberships_guard_clock_policies'),
  "policy RPC and guard");
ok(sql.includes('public.clock_punch')&&
  sql.includes('outside_branch_radius')&&
  sql.includes('branch_not_allowed')&&
  sql.includes('clock_out_client_id'),
  "clock RPC branch/radius/idempotency");
ok(schema.includes('public.clock_punch')&&setup.includes('public.clock_punch'),
  "clock SQL in schema/setup");
const panel=auth.slice(auth.indexOf('function personalSettingsHtml()'),
  auth.indexOf('function readPersonalSettingsForm()'));
ok(panel.includes('var manager=!!(o&&!spaces.owner&&o.myRole==="manager")')&&
  panel.includes('(manager?\'<label class="f">\'+esc(ps("weekStart"))'),
  "week start manager only");
ok(auth.includes('o.payroll_rules.weekStart')&&
  auth.includes('setOrgWeekStart(o.id,values.weekStart)')&&sql.includes('public.set_org_week_start'),
  "week start organization policy");
ok(auth.includes("payReportHtml(o)")&&auth.includes("myPayReport"),"own pay sales report");
ok(!auth.includes("payExcel")&&!auth.includes("exportPayReport"),"no Excel in own report");
ok(auth.includes("canManagePayItems()")&&auth.includes("payItemsManageHtml(o)"),"deductions additions manager accountant permitted UI");
ok(sql.includes("public.can_manage_pay_items")&&sql.includes("caller.role='accountant'")&&sql.includes("records_guard_pay_items"),"deductions additions server guard");
console.log("clock-punch: "+n+" ok");

{
 const sql=fs.readFileSync(__dirname+'/../supabase/clock-punch.sql','utf8');
 assert(sql.includes('can_manual_clock'));
 assert(sql.includes("'assistant_manager','accountant'"));
 assert(sql.includes("'hr','store_manager'"));
 assert(sql.includes('save_manual_clock'));
 assert(sql.includes('save_own_sale'));
 assert(sql.includes('records_guard_shift_sale'));
 assert(auth.includes('canManualClock'));
 assert(auth.includes('manualClockHtml'));
 assert(auth.includes('addSaleHtml'));
 assert(auth.includes('"hr"'));
}

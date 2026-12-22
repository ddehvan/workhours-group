"use strict";
/* ورژن 3.03: تنظیمات حقوق پورسانت و غیره توسط پدرها انجام می‌شود. */
const fs=require("fs");let n=0;function ok(c,m){if(!c){console.error("FAIL",m);process.exit(1)}n++}
const auth=fs.readFileSync("auth.js","utf8"),
 client=fs.readFileSync("supabase-client.js","utf8"),
 sql=fs.readFileSync("supabase/member-pay-settings.sql","utf8");
const P=require("../personal-settings.js");
const langs=["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"];
langs.forEach(l=>["paySettings","payByParent","paySetup"].forEach(k=>ok(P.PAY_STR[l][k],l+"."+k)));
ok(P.str("fa","paySettings")==="تنظیمات حقوق","fa title");
ok(JSON.stringify(P.PAY_KEYS)==='["rate","percent","taxRate","anchor"]',"pay keys");
const pay=P.normalizePay({rate:25,percent:5,taxRate:13,anchor:"2026-12-21",weekStart:6},"en");
ok(pay.rate===25&&pay.percent===5&&pay.anchor==="2026-12-21"&&!("weekStart" in pay),"normalizePay");
/* Financial fields live only in access-tab selected-person editor. */
ok(!auth.includes("memberPayHtml(m)"),"no pay fields in member edit");
ok(auth.includes('memberPayHtml(m,"financialEdit")'),"access person pay fields");
["Rate","Percent","TaxRate","Anchor"].forEach(id=>ok(auth.includes('prefix+"'+id+'"'),"field "+id));
ok(!auth.includes("readMemberPay()"),"member edit does not read pay");
ok(auth.includes('readMemberPay("financialEdit")'),"access person reads pay");
ok(auth.includes("pay_settings:m.pay_settings"),"org list pay");
/* Own settings read-only in an organization, overlay parent values. */
ok(auth.includes("function payReadOnly()"),"readonly rule");
ok(auth.includes("o.membership.pay_settings"),"overlay membership pay");
ok((auth.match(/\+ro\+/g)||[]).length===4,"four readonly inputs");
ok(auth.includes('ps("payByParent")'),"readonly note");
ok(auth.includes("normalizePay(personalSettings(),lang())"),"reset keeps pay");
/* Client + server enforcement. */
ok((client.match(/set_member_pay_settings/g)||[]).length===1,"only access financial save path");
ok(client.includes("r.pay_settings = r.pay_settings || i.pay_settings"),"pending fallback pay");
ok(sql.includes("add column if not exists pay_settings"),"columns");
ok(sql.includes("can_edit_financial_member"),"parent permission");
ok(sql.includes("inviter_id = auth.uid()"),"direct inviter permission");
ok(sql.includes("memberships_guard_pay"),"membership guard");
ok(sql.includes("user_settings_guard_pay"),"settings guard");
ok(sql.includes("inv.pay_settings"),"accept copies pay");
ok(sql.includes("pay_settings jsonb"),"lists return pay");
ok(fs.readFileSync("supabase/schema.sql","utf8").includes("set_member_pay_settings"),"schema");
ok(fs.readFileSync("supabase/setup.sql","utf8").includes("set_member_pay_settings"),"setup");
ok(fs.readFileSync("index.html","utf8").includes("Version 3.03"),"version");
ok(fs.readFileSync("sw.js","utf8").includes("workhours-group-v142"),"cache");
console.log("member-pay-settings",n,"ok");

/* ورژن 2.39: مدیر فروش امکان دعوت دارد + کمبوی مجموعه کامل دیده شود */
const fs=require("fs");let n=0;function ok(c,m){if(!c){console.error("FAIL",m);process.exit(1)}n++}
const auth=fs.readFileSync("auth.js","utf8"),css=fs.readFileSync("styles.css","utf8"),
 sql=fs.readFileSync("supabase/sales-manager-invite.sql","utf8"),
 edge=fs.readFileSync("supabase/functions/send-invite-email/index.ts","utf8"),
 client=fs.readFileSync("supabase-client.js","utf8");
ok(auth.includes('o.myRole==="sales_manager"'),"canInvite sales");
ok(auth.includes("function canInvite()"),"canInvite fn");
ok(!auth.includes('assistant_manager")||o.myRole==="accountant"'),"deputy/accountant no invite");
ok(auth.includes('["store_manager","supervisor","assistant_manager","employee"]'),"sales role limit");
ok(auth.includes("myBranchScope"),"branch scope");
ok(client.includes("membership_branches(branch_id)"),"my branches loaded");
ok(sql.includes("my_role(org_id) = 'sales_manager'"),"sql policy sales");
ok(sql.includes("mb.branch_id = branch_id"),"sql branch scope");
ok(sql.includes("'manager','sales_manager'"),"email_has_account sales");
ok(edge.includes('m.role === "sales_manager"'),"edge email sales");
ok(css.includes("max-height:calc(100dvh - 190px)"),"picker fits height");
ok(css.includes("overflow-y:auto"),"picker internal scroll");
ok(auth.includes("fitOrgPicker"),"picker fit JS");
ok(fs.readFileSync("index.html","utf8").includes("Version 2.39"),"version");
ok(fs.readFileSync("sw.js","utf8").includes("workhours-group-v78"),"cache");
console.log("sales-manager-invite",n,"ok");

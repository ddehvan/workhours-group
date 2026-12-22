"use strict";
/* ورژن 3.03: empty organization name tapped بساز gave no
   notification (silent return). Required validation is red,
   in place under the field, focused, never silent. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js");let n=0;
const ok=(c,m)=>{assert.ok(c,m);n++;};
ok(auth.includes("function fieldError(id,text){"),"helper");
ok(auth.includes('el.className="msg inlineMsg err fieldTip"'),"red in place");
ok(auth.includes('f.setAttribute("aria-invalid","true")'),"aria invalid");
ok(auth.includes("f.focus({preventScroll:true})"),"focus field");
ok(auth.includes("fieldTip"),"popup tooltip near field");
ok(read("styles.css").includes(".fieldTip::before"),"tooltip arrow");
ok(auth.includes("el.scrollIntoView"),"scroll into view");
ok(!auth.includes("if (!name) return;"),"no silent create-org return");
ok(auth.includes('fieldError("newOrgName", t("orgNameRequired"))'),"org name");
ok(auth.includes('fieldError("newOrgMgr", t("errInvalidEmail"))'),"manager email");
ok(auth.includes('fieldError("supaEmail"'),"auth email");
ok(auth.includes('fieldError("supaPass"'),"auth password");
ok(auth.includes('fieldError("inviteEmail"'),"invite email");
ok(auth.includes('fieldError("branchName"'),"branch name");
ok(auth.includes('fieldError("customRoleName"'),"custom role");
ok(auth.includes('fieldError("editOrgName-"+id'),"org edit");
ok(auth.includes('fieldError(!f.first_name?"profileFirst":"profileLast"'),"profile");
ok(read("styles.css").includes(".fieldInvalid{border-color:#d93636!important;background:#ffe3e3!important"),"red border and background until filled");
ok(auth.includes("String(el.value||\"\").trim()"),"clears only when filled");
ok(read("index.html").includes("Version 3.03"),"version");
ok(read("sw.js").includes("workhours-group-v142"),"cache");
console.log("required-validation tests passed:",n);

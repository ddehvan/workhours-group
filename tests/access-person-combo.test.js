const fs=require("fs"),assert=require("assert");
const auth=fs.readFileSync("auth.js","utf8");let n=0;
function ok(c,m){assert.ok(c,m);n++}
ok(auth.includes('id="accessSettings"'),"one access card");
ok(!auth.includes('id="userPermsSettings"'),"no user list card");
ok(!auth.includes('id="financialSettings"'),"no financial list card");
ok(auth.includes('hybridChoiceHtml("accessPersonChoice"'),"person combo");
ok(auth.includes('t("accessPerson"),null,true'),"person search always");
ok(auth.includes('accessPersonSel=item.getAttribute'),"select one person");
ok(auth.indexOf('accessTypeChoice')<auth.indexOf('accessRoleChoice'),"defaults first");
ok(auth.indexOf('accessRoleChoice')<auth.indexOf('accessPersonChoice'),"person after role");
ok(auth.includes('data-save-access-card'),"per-user save kept");
ok(!auth.includes('canManageAccess()&&m.role!=="manager"&&!m.is_self'),"initial self controls shown");
ok(auth.includes('var fixedAccess=m.role==="manager"'),"manager access fixed");
ok(auth.includes('accessManagerFixed'),"manager fixed note");
ok(auth.includes('data-save-financial'),"financial save kept");
ok(fs.readFileSync("index.html","utf8").includes("Version 3.74"),"version");
ok(fs.readFileSync("sw.js","utf8").includes("workhours-group-v213"),"cache");
console.log("access-person-combo",n,"ok");

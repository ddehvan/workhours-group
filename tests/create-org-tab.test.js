"use strict";
/* ورژن 2.59: ساخت مجموعه داخل تب مجموعه‌ها است، نه تنظیمات
   (Davoud Dec 21: «این نباید در قسمت ساخت مجموعه ها باشد؟»).
   The create form lived in the فضاهای من card shown above every
   tab, so it appeared in تنظیمات too. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
function body(name){
  const i=auth.indexOf("function "+name+"(");
  assert.ok(i>=0,name+" exists");
  const j=auth.indexOf("\n  function ",i+10);
  return auth.slice(i,j<0?undefined:j);
}
const spaces=body("spacesHtml");
ok(!spaces.includes("createOrgForm")&&!spaces.includes("createOrgToggle")&&!spaces.includes("newOrgName"),
  "no create-org form in فضاهای من card above settings");
const create=body("createOrgHtml");
ok(create.includes('if(!(spaces&&spaces.owner)) return "";'),"create org owner only");
["createOrgToggle","createOrgForm","newOrgName","newOrgCurrency","newOrgTz","newOrgMgr","createOrgBtn"]
  .forEach(id=>ok(create.includes(id),"create form field "+id));
const orgs=body("organizationsHtml");
ok(orgs.includes("createOrgHtml()"),"create form inside مجموعه‌ها tab");
ok(orgs.indexOf("createOrgHtml()")<orgs.indexOf('id="orgListSearch"'),"create form above organizations list");
const panels=body("orgPanelsHtml");
ok(panels.includes('if(orgTab==="orgs") return organizationsHtml();'),"orgs tab renders organizations");
ok(!body("ownerSettingsHtml").includes("createOrg"),"no create org in owner settings");
ok(auth.includes('showCreateOrg:"＋ ساخت مجموعه"')&&auth.includes('hideCreateOrg:"بستن ساخت مجموعه"'),"FA labels");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 2.59"),"version");
ok(fs.readFileSync(path.join(root,"app.js"),"utf8").includes('version:"ورژن 2.59"'),"FA ورژن");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v98"),"cache");
console.log("create-org-tab tests passed:",n);

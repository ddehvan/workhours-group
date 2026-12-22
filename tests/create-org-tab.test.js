"use strict";
/* ورژن 2.91: ساخت مجموعه داخل تب مجموعه‌ها است، نه تنظیمات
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
ok(auth.includes('showCreateOrg:"＋ ساخت مجموعه"'),"FA open label");
ok(!auth.includes("hideCreateOrg")&&!auth.includes("بستن ساخت مجموعه"),"no close-create button/label anywhere");
ok(create.includes('open ? \'\' :')&&create.includes('t("showCreateOrg")'),"open form has no toggle/close button, closed shows ＋ ساخت مجموعه");
ok(auth.includes("createOrgOpen=true; render();")&&!auth.includes("createOrgOpen=!createOrgOpen"),"toggle only opens");
ok(auth.includes("createOrgOpen = false; orgPickerOpen = false;"),"form auto-closes after successful create");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 2.91"),"version");
ok(fs.readFileSync(path.join(root,"app.js"),"utf8").includes('version:"ورژن 2.91"'),"FA ورژن");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v130"),"cache");
console.log("create-org-tab tests passed:",n);

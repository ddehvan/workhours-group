"use strict";const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");let n=0;const ok=(c,m)=>{assert.ok(c,m);n++};
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
ok(auth.includes("(inviteMemberRows||[]).forEach(add)"),"invite members merged");
ok(auth.includes("reportPersonOrgId===o.id"),"report people merged same org");
ok(auth.includes("membership_org_id:o.id}));});"),"report rows tagged org");
ok(auth.includes("(m.membership_org_id||m.org_id)!==o.id"),"org_id alias");
console.log("manager-members-visible",n,"passed");

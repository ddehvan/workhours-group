"use strict";const assert=require("assert"),fs=require("fs"),path=require("path");const auth=fs.readFileSync(path.join(__dirname,"..","auth.js"),"utf8");let n=0;const ok=(c,m)=>{assert.ok(c,m);n++};
ok(auth.includes("bindClockControls(document);\n    bindOwnerClock();"),"bind loads owner members on render");
ok(auth.includes("ownerClock.loadingOrg===ownerClock.orgId"),"in-flight guard");
ok(auth.includes('[{user_id:"",name:oc("member"),role:""}]'),"member selector always rendered");
ok(auth.includes("card.ontoggle=function(){if(card.open)loadOwnerClockOrg();};"),"load on fold open");
console.log("owner-members-immediate",n,"passed");

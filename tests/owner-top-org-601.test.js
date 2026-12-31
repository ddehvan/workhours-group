const fs=require("fs");const auth=fs.readFileSync("auth.js","utf8");let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
ok(!auth.includes('hybridChoiceHtml("ownerClockOrg"'),"inner org combo removed");
ok(!auth.includes('id==="ownerClockOrg"'),"inner org handler removed");
ok(auth.includes("if(selectedOrgId"),"members follow top selected org");
ok(auth.includes('hybridChoiceHtml("ownerClockMember"'),"member selector shown directly");
console.log("owner-top-org-601",n);

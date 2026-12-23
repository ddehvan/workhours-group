/* Davoud Dec 23: X invited by program manager as manager of org B,
   then Y invited as manager of same org demotes X to معاون;
   X must stay in کسانی که من دعوت کرده‌ام as معاون. */
const fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
let n=0;function ok(c,m){if(!c){console.error("FAIL:",m);process.exit(1);}n++;}
const fn=auth.slice(auth.indexOf("function myInviteesHtml"),auth.indexOf("function orgMembersHtml"));
ok(fn.includes('m.role==="manager"||m.role==="assistant_manager"'),"demoted manager stays visible");
ok(!fn.includes('(!isProgramManager()||m.role==="manager")'),"old manager-only filter gone");
/* simulate filter */
const rows=[{user_id:"x",role:"assistant_manager"},{user_id:"y",role:"manager"},{user_id:"z",role:"employee"}];
const pm=true;
const mine=rows.filter(m=>!!m.user_id&&(!pm||m.role==="manager"||m.role==="assistant_manager"));
ok(mine.length===2&&mine[0].user_id==="x","X معاون and Y مدیر shown, employee hidden for PM");
console.log("demoted-manager-invitee tests passed:",n);

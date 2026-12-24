"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js");let n=0;function ok(c,m){assert.ok(c,m);n++}
ok(read("index.html").includes("Version 4.55"),"version");
ok(read("sw.js").includes("workhours-group-v289"),"cache");
ok(auth.includes("function existingMemberSameRole"),"existing member check");
ok(auth.includes("m.membership_org_id===org.id&&m.role===role"),"same org and role");
ok(auth.includes("sameBranchScope(memberBranchIds(m),branches||null)"),"same branch scope");
ok(auth.includes('msg=t("alreadyMemberSameRole")'),"clear message");
ok(auth.includes("WGSupa.cancelInvitation(d.draftId||d.pendingEditId)"),"duplicate draft/pending removed");
ok(auth.includes("function visibleMyInviteRows"),"recipient duplicate filtered");
ok(auth.includes("o.myRole===inv.role"),"already holds invited role");
ok(auth.includes("var visible=visibleMyInviteRows()"),"accept list uses filtered rows");
console.log("duplicate-invite-same-role: "+n+" ok");

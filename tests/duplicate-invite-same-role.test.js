"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js");let n=0;function ok(c,m){assert.ok(c,m);n++}
ok(read("index.html").includes("Version 4.72"),"version");
ok(read("sw.js").includes("workhours-group-v306"),"cache");
ok(auth.includes("function existingMemberSameRole"),"existing member check");
ok(auth.includes("m.membership_org_id===org.id&&m.role===role"),"same org and role");
ok(!auth.includes("sameBranchScope(memberBranchIds(m),branches||null)"),"duplicate ignores branch scope");
ok(auth.includes('t("appLinkOnlySent")'),"clear message");
ok(auth.includes("WGSupa.cancelInvitation(d.draftId||d.pendingEditId)"),"duplicate draft/pending removed");
ok(auth.includes("function visibleMyInviteRows"),"recipient duplicate filtered");
ok(auth.includes("o.myRole===inv.role"),"already holds invited role");
ok(auth.includes("var visible=visibleMyInviteRows()"),"accept list uses filtered rows");
console.log("duplicate-invite-same-role: "+n+" ok");
// Dec 23: duplicate gets ONLY the app link; preview matches email.
ok(auth.includes("WGSupa.sendAppLinkEmail(targetOrg.id,email,role,branches)"),"duplicate emails app link only");
ok(auth.includes('return personalInviteLink("");'),"duplicate preview is only app link");
ok(auth.includes("knownExistingEmail(d.email)||!!d.emailMember"),"preview existing-account sign-in text");
ok(auth.includes("(memberRows||[]).concat(orgMemberRows||[])"),"existing detection includes org members");
ok((auth.match(/appLinkOnlySent/g)||[]).length>=14,"app-link message in 14 languages");
const client=read("supabase-client.js");
ok(client.includes('mode: "app_link_only"'),"client app-link mode");
const edge=read("supabase/functions/send-invite-email/index.ts");
ok(edge.includes('body.mode === "app_link_only"'),"edge app-link mode");
ok(edge.includes('"Payroll", APP_LINK'),"edge sends only fixed app link");
ok(edge.includes("NOT_SAME_ROLE_MEMBER"),"edge verifies same-role member");
console.log("duplicate app-link-only: "+n+" ok");

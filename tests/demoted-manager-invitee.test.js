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
/* 4.25: edit form for PM includes معاون and actual role, so
   opening Arsham (assistant_manager) defaults to معاون and an
   unchanged save sends assistant_manager, promoting nobody. */
const devAuth=fs.readFileSync(path.join(root,"..","workhours-group-dev","auth.js"),"utf8");
for(const src of [auth,devAuth]){
  ok(src.includes('isProgramManager()?["manager","assistant_manager"]'),"PM edit options include deputy");
  ok(src.includes('if(m.role&&rs.indexOf(m.role)<0)rs.push(m.role)'),"actual role always in edit options");
  ok(!src.includes('isProgramManager()?["manager"]:allRolesOf'),"manager-only edit default gone");
}
console.log("demoted-manager edit-role tests passed");
/* 4.26: one manager only — promoting demotes previous to معاون */
const sql=fs.readFileSync(path.join(root,"supabase","one-manager.sql"),"utf8");
ok(sql.includes("enforce_one_manager")&&sql.includes("memberships_one_manager"),"one-manager trigger");
ok(sql.includes("set role = 'assistant_manager'"),"previous manager demoted to deputy");
ok(sql.includes("manager_id = new.user_id"),"org manager pointer follows promotion");
console.log("one-manager tests passed");
/* 4.27: confirmation before promoting over an existing manager */
for(const src of [auth,devAuth]){
  ok(src.includes("confirmPromoteManager"),"promote confirmation text");
  ok(src.includes('otherMgrs.length&&!await askConfirm(t("confirmPromoteManager")'),"confirm when another manager exists");
  ok(src.includes('updateDescendantMember(x.membership_id,pf,"assistant_manager"'),"client demotes previous manager after confirm");
  ok(src.includes("مدیر وجود دارد"),"Persian confirmation wording");
}
console.log("promote-confirmation tests passed");
/* 4.28: deputy = manager level, except manager info/financial;
   only accountant accesses manager financial */
const depSql=fs.readFileSync(path.join(root,"supabase","deputy-authority.sql"),"utf8");
ok(depSql.includes("p_role in ('manager','assistant_manager')"),"deputy manager-level perms");
ok(depSql.includes("caller.role = 'assistant_manager'"),"deputy financial rule");
ok(depSql.includes("caller.role = 'accountant'"),"accountant manager financial");
ok(depSql.includes("Deputy cannot edit manager"),"deputy cannot edit manager");
/* membership table is public.memberships, never group_members */
ok(depSql.includes("public.memberships"),"deputy sql uses memberships table");
ok(!/(from|join|into|update|table)\s+(public\.)?group_members\b/i.test(
  depSql.replace(/--[^\n]*/g,"").replace(/'\(from\|join[^']*'/g,"")),
  "deputy sql has no group_members table reference");
ok(!depSql.includes("'public.group_members'::regclass"),
  "deputy sql never casts missing group_members to regclass");
for(const src of [auth,devAuth]){
  ok(src.includes('o.myRole==="assistant_manager"&&m.role==="manager") return false'),"client deputy no manager financial");
  ok(src.includes('o.myRole==="accountant"&&m.role==="manager") return true'),"client accountant manager financial");
}
console.log("deputy-authority tests passed");

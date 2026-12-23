const fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
const canon=read("supabase/settings-save-org-id-fix.sql");
ok(canon.includes("target_org_id uuid;"),"renamed variable");
ok(canon.includes("m.org_id = target_org_id"),"qualified column");
ok(canon.includes("m.user_id = new.user_id"),"qualified user");
ok(!canon.includes("org_id = org_id"),"no ambiguous ref");
ok(canon.split("\n").every(x=>x.length<=38),"short SQL lines");
ok(!canon.includes("--"),"comment-free SQL");
for(const f of fs.readdirSync(path.join(root,"supabase"))){
  if(!f.endsWith(".sql"))continue;
  const s=read("supabase/"+f);
  ok(!s.includes("and org_id = org_id"),f+" no 42702 pattern");
  if(s.includes("guard_user_pay_settings")&&f!=="settings-save-org-id-fix.sql")
    ok(s.trimEnd().endsWith(canon.trimEnd()),f+" canonical tail");
}
ok(read("index.html").includes("Version 3.74"),"version");
ok(read("sw.js").includes("workhours-group-v213"),"cache");
console.log("settings-save-org-id:",n,"passed");

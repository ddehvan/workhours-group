"use strict";
/* ورژن 3.14: DEV 1.6 Save threw ReferenceError: linkId is not defined
   (supabase-client.js:575:39). Root cause: the invitee-link pay block
   was duplicated into updateDescendantMember, where linkId does not
   exist, and updateMyInviteeLink never saved pay at all. A no-undef
   audit also found `mine` undefined in inviteeOrgsHtml. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
for(const dir of [root,path.join(root,"..","workhours-group-dev")]){
  const client=fs.readFileSync(path.join(dir,"supabase-client.js"),"utf8");
  const auth=fs.readFileSync(path.join(dir,"auth.js"),"utf8");
  ok(!auth.includes('t(mine.length?"noMemberMatch":"noMyInvitees")'),
     dir+" no undefined mine in inviteeOrgsHtml");
  ok(auth.includes('t("inviteeNoOrg")'),dir+" empty org list message");
  const descEnd=[client.indexOf("memberAccessPerms:"),client.indexOf("setDescendantBlocked:")].filter(x=>x>client.indexOf("updateDescendantMember:")).sort((a,b)=>a-b)[0];
  const desc=client.slice(client.indexOf("updateDescendantMember:"),descEnd);
  const link=client.slice(client.indexOf("updateMyInviteeLink:"),
    client.indexOf("removeInviteeLinkCurrentOrg:"));
  ok(!desc.includes("linkId"),dir+" descendant path has no linkId");
  ok(!desc.includes("set_member_pay_settings"),
     dir+" member edit does not save financial settings");
  ok(!link.includes("set_member_pay_settings"),
     dir+" invitee edit does not save financial settings");
}
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 3.78"),"version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v217"),"cache");
/* Behaviour: member/invitee Save paths complete without financial save. */
global.WGSupabaseConfig={url:"https://example.supabase.co",publishableKey:"pub"};
global.localStorage={getItem:()=>JSON.stringify({access_token:"t",refresh_token:"r",
  expires_at:Date.now()+3600000,
  user:{id:"123e4567-e89b-42d3-a456-426614174000",email:"a@example.com"}}),
  setItem:()=>{},removeItem:()=>{}};
let calls=[];
global.fetch=(url,opts)=>{calls.push({url,body:JSON.parse(opts.body||"{}")});
  const body=url.includes("/auth/v1/user")
    ?JSON.stringify({id:"123e4567-e89b-42d3-a456-426614174000",email:"a@example.com"})
    :url.includes("my_blocked")?"false":"[]";
  return Promise.resolve({ok:true,status:200,text:()=>Promise.resolve(body)});};
delete require.cache[require.resolve("../supabase-client.js")];
const api=require("../supabase-client.js");
const profile={first_name:"A",last_name:"B",email:"a@example.com"};
(async()=>{
  calls=[];
  await api.updateDescendantMember("m1",profile,"employee",null,false,"true");n++;
  let payCalls=calls.filter(c=>c.url.includes("set_member_pay_settings"));
  assert.strictEqual(payCalls.length,0,"descendant edit sends no pay");n++;
  calls=[];
  await api.updateMyInviteeLink("l1",profile,"employee",null,false,"true");n++;
  payCalls=calls.filter(c=>c.url.includes("set_member_pay_settings"));
  assert.strictEqual(payCalls.length,0,"link edit sends no pay");n++;
  console.log("undefined-vars tests passed:",n);
})().catch(e=>{console.error(e);process.exit(1);});

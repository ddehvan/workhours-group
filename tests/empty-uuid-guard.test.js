"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
const client=fs.readFileSync(path.join(root,"supabase-client.js"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
ok(client.includes("function hasEmptyUuidPath"),"central path guard");
ok(client.includes("function hasEmptyUuidBody"),"central body guard");
ok(client.includes('method === "GET" ? Promise.resolve([])'),"empty UUID GET resolves without network");
ok(client.includes("if (!isUuid(orgId)) return Promise.resolve([]);"),"org fetches require valid UUID");
ok(auth.includes("if(!WGSupa.isUuid(dest)"),"backup branches only for valid org");
ok(auth.includes("WGSupa.isUuid(o.id)"),"loadOrgData branches only for valid org");
ok(auth.includes("loadOrgData({preserveMsg:true}).catch(function(){})"),"reload cannot replace save success");
ok(auth.includes('msg=t("memberSaved")'),"member save success retained");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 3.78"),"version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v217"),"cache");
// Behaviour: branches("") and other empty-UUID reads make no fetch call.
global.WGSupabaseConfig={url:"https://example.supabase.co",publishableKey:"pub"};
global.localStorage={getItem:()=>JSON.stringify({access_token:"t",refresh_token:"r",expires_at:Date.now()+3600000,user:{id:"123e4567-e89b-42d3-a456-426614174000",email:"a@example.com"}}),setItem:()=>{},removeItem:()=>{}};
let calls=0;global.fetch=()=>{calls++;return Promise.resolve({ok:true,status:200,text:()=>Promise.resolve("[]")});};
delete require.cache[require.resolve("../supabase-client.js")];
const api=require("../supabase-client.js");
(async()=>{
  assert.deepStrictEqual(await api.branches(""),[]);n++;
  assert.deepStrictEqual(await api.branches("not-a-uuid"),[]);n++;
  assert.deepStrictEqual(await api.organizationRoles(""),[]);n++;
  assert.deepStrictEqual(await api.orgMembers(""),[]);n++;
  assert.deepStrictEqual(await api.request("GET","/rest/v1/branches?org_id=eq.&select=*"),[]);n++;
  assert.strictEqual(calls,0,"no empty UUID network calls");n++;
  await assert.rejects(()=>api.request("PATCH","/rest/v1/branches?id=eq.",{name:"x"}),/EMPTY_UUID_QUERY/);n++;
  assert.strictEqual(calls,0,"empty UUID write blocked locally");n++;
  console.log("empty-uuid-guard tests passed:",n);
})().catch(e=>{console.error(e);process.exit(1);});

"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
const sql=fs.readFileSync(path.join(root,"supabase/registered-waiting.sql"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
ok(sql.includes("update public.invitee_links l"),"links registered account");
ok(sql.includes("lower(l.email)"),"detect by invited email");
ok(sql.includes("then 'waiting_acceptance'"),"waiting status");
ok(sql.includes("i.status = 'pending'"),"pending invitation required");
ok(sql.includes("public.memberships mm"),"accepted when membership exists");
ok(!sql.includes("--"),"copy-safe no comments");
ok(Math.max.apply(null,sql.split("\n").map(x=>x.length))<=38,"short lines");
ok(auth.includes('m.status==="waiting_acceptance"'),"UI waiting state");
ok(auth.includes('t(pending?"waitingAcceptance"'),"UI waiting chip");
ok(auth.includes('waitingAcceptance:"در انتظار تایید"'),"Persian label");
["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"].forEach(l=>{
 ok(new RegExp(l+":\\{draftInvites:[^}]*waitingAcceptance:").test(auth),"label "+l);});
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 3.78"),"version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v217"),"cache");
ok(sql.includes("sync_invitee_link_org"),"backfill missing link");
ok(sql.includes("public.user_emails e"),"match secondary email");
ok(auth.includes('m.status==="waiting_acceptance" ||'),"waiting regardless org");
console.log("registered-waiting tests passed:",n);

"use strict";
const fs=require("fs"),path=require("path"),assert=require("assert");
const here=path.join(__dirname,"..");
const isDev=fs.readFileSync(path.join(here,"index.html"),"utf8").includes("DEV ");
const root=isDev?path.join(here,"..","workhours-group"):here;
const dev=isDev?here:path.join(root,"..","workhours-group-dev");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,"auth.js"),"utf8");
 const notices=[...auth.matchAll(/noOrgNotice:"((?:\\.|[^"\\])*)"/g)].map(m=>m[1]);
 ok(notices.length===14,dir+" notice in 14 languages");
 ok(notices.every(x=>x.includes("{email}")),dir+" account email kept");
 ok(auth.includes("دعوت لزوماً با ایمیل نیست؛ ممکن است پیامکی باشد یا اصلاً پیامی نیاید و فقط داخل برنامه دیده شود"),dir+" FA email/text/none wording");
 ok(auth.includes("does not have to come by email; it may come by text message, or there may be no message at all"),dir+" EN email/text/none wording");
 ok(!auth.includes("منتظر دعوتی بمانید که به این ایمیل فرستاده می‌شود"),dir+" old FA email-only wording removed");
 ok(!auth.includes("wait for an invitation sent to this email"),dir+" old EN email-only wording removed");
}
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 4.67"),"normal version");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v301"),"normal cache");
ok(fs.readFileSync(path.join(dev,"index.html"),"utf8").includes("DEV 2.79"),"DEV version");
ok(fs.readFileSync(path.join(dev,"sw.js"),"utf8").includes("workhours-group-dev-v173"),"DEV cache");
console.log("no-org-invitation-message",n,"ok");

"use strict";
/* ورژن 3.12: app slow, delete took 3-5s (Davoud Dec 21:
   «برنامه خیلی کند شده وقتی چیزی پاک میکنم ۳ الی ۵ ثانیه طول میکشد»). */
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
const client=fs.readFileSync(path.join(root,"supabase-client.js"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
ok(client.includes("accountCheckCache"),"account check cached before writes");
ok(client.includes("Date.now() + 15000"),"healthy account check cached 15s");
ok(auth.includes("claimedLinkKeys"),"invitee-link claim once per user+org");
ok(auth.includes('mine.filter(function(o){return o.id===selectedOrgId;})'),
  "invite roles read only for selected organization");
ok(auth.includes("Date.now()-lastFocusLoad>30000"),"focus reload throttled");
ok(auth.includes("branchRows=branchRows.filter"),"branch delete optimistic");
ok(auth.includes("inviteRows=inviteRows.filter"),"cancel invite optimistic");
ok(auth.includes("memberRows=memberRows.filter"),"member delete optimistic");
ok(auth.includes("spaces.orgs=spaces.orgs.filter"),"org delete optimistic, no loadSpaces");
const delOrg=auth.slice(auth.indexOf("function deleteOrg("),auth.indexOf("function deleteOrg(")+1600);
ok(!delOrg.includes("msg=t(\"orgDeleted\");msgErr=false;return loadSpaces()"),
  "org delete success does not full-reload spaces");
ok(fs.readFileSync(path.join(root,"index.html"),"utf8").includes("Version 3.12"),"version");
ok(fs.readFileSync(path.join(root,"app.js"),"utf8").includes('version:"ورژن 3.12"'),"FA ورژن");
ok(fs.readFileSync(path.join(root,"sw.js"),"utf8").includes("workhours-group-v151"),"cache v107");
console.log("speed-delete tests passed:",n);

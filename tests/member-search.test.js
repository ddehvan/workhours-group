/* ورژن 3.14: 1000 members must stay findable (Davoud). */
const fs=require("fs"), assert=require("assert");
global.WGOrgSearch=require("../org-search.js");
const M=require("../member-search.js");
let n=0; const ok=(c,m)=>{assert.ok(c,m);n++;};
const rows=Array.from({length:1000},(_,i)=>({name:"Member "+i,
  email:"m"+i+"@x.com",role:i%2?"employee":"supervisor",
  branchId:i%3?"b1":"b2",branchNames:i%3?"Burlington":"Warehouse",
  inviter:i%5?"Elina":"Davoud"}));
ok(M.filter(rows,{q:"member 999"}).length===1,"search name");
ok(M.filter(rows,{q:"m42@x"}).length===1,"search email");
ok(M.filter(rows,{role:"supervisor"}).length===500,"filter role");
ok(M.filter(rows,{branch:"b2"}).length===334,"filter branch");
ok(M.filter(rows,{inviter:"elina"}).length===800,"filter inviter");
ok(M.filter(rows,{q:"member",role:"employee",inviter:"Davoud"}).length===100,"combined");
const p=M.page(rows,50);
ok(p.rows.length===50&&p.total===1000&&p.hasMore&&p.next===100,"page cap 50 + show more");
ok(M.page(rows,1000).hasMore===false,"no more at end");
ok(M.inviters(rows).join(",")==="Davoud,Elina","inviter options");
const auth=fs.readFileSync("auth.js","utf8");
ok(auth.includes("memberFilterControls")&&auth.includes("data-member-more"),"controls wired");
ok(auth.includes('memberListPage("invitees"')&&auth.includes('inviteOnly?"inviteMembers":"orgMembers"'),"both lists");
for(const k of ["memberSearch","filterRole","filterBranch","filterInviter","showMore","memberCount","noMemberMatch"])
  ok((auth.match(new RegExp(k+":","g"))||[]).length>=14,k+" 14 languages");
ok(fs.readFileSync("index.html","utf8").includes("Version 4.62"),"version");
ok(fs.readFileSync("index.html","utf8").includes("member-search.js"),"script loaded");
ok(fs.readFileSync("sw.js","utf8").includes("workhours-group-v296"),"cache");
console.log("member-search: "+n+" ok");

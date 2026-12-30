"use strict";
/* 5.66/DEV 3.74 (Davoud: «روزهای هفته جستجو چرا داره؟»):
   short choice lists (<=10) have no search box/count/keyboard;
   long lists keep search/clear/count. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
let n=0;function ok(c,m){assert.ok(c,m);n++;}

/* extract and run the real hybridChoiceHtml with stubs */
const start=auth.indexOf("function hybridChoiceHtml");
const end=auth.indexOf("\n  function roleChoice",start);
assert.ok(start>0&&end>start,"hybridChoiceHtml found");
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const t=k=>({memberCount:"{shown} of {total}",closeSheet:"Close",searchChoice:"Search…",clearSearch:"Clear",noChoiceMatch:"No match"})[k]||k;
const hybridChoiceHtml=eval("("+auth.slice(start,end).trim()+")");
const opts=m=>Array.from({length:m},(_,i)=>({value:String(i),label:"Day "+i}));

/* weekday picker: 7 options, no search, no count, all visible, selected marked */
const week=hybridChoiceHtml("payWeekday",opts(7),"1","Week start day");
ok(!week.includes("data-choice-search"),"7 weekdays: no search box");
ok(!week.includes("data-choice-count"),"7 weekdays: no count label");
ok(!week.includes("data-choice-clear"),"7 weekdays: no clear button");
ok((week.match(/data-choice-id="payWeekday"/g)||[]).length===7,"7 weekdays: all 7 options rendered");
ok(week.includes('data-choice-value="1"')&&week.includes("sel isSelected"),"selected weekday highlighted");

/* boundary: 10 short, 11 long */
ok(!hybridChoiceHtml("a",opts(10),"0","A").includes("data-choice-search"),"10 options: no search");
const long=hybridChoiceHtml("b",opts(11),"0","B");
ok(long.includes("data-choice-search"),"11 options: search kept");
ok(long.includes("data-choice-count"),"11 options: count kept");
ok(long.includes("data-choice-clear"),"11 options: clear kept");
const members=hybridChoiceHtml("reportPerson",opts(40),"0","Person");
ok(members.includes("data-choice-search"),"long member list: search kept");

/* threshold consistent, autofocus only via search input existence */
ok(auth.includes("options.length>10"),"threshold >10 in code");
ok(!auth.includes("options.length>6"),"old >6 threshold gone");
ok(auth.includes("var orgSearchable = orgs.length > 10;"),"org picker same threshold");

console.log("short-list-search tests passed:",n);

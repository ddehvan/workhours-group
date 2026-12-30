"use strict";
/* 5.69: save feedback under its button (no detached box below the
   branch form), success does not reopen a closed fold, and no
   black rectangular focus outline in rounded folds/buttons. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js"),css=read("styles.css");
let n=0;function ok(c,m){assert.ok(c,m);n++;}
ok(!auth.includes('lastActionAnchor="";lastActionSection="branchesCard"'),
  "branch save keeps button anchor");
ok(auth.includes('lastActionAnchor="#branchSave"'),"branch msg under save button");
ok(!auth.includes("if(sec)sec.appendChild(el); else host.appendChild(el);"),
  "no detached section-end message box");
ok(auth.includes("function closedFoldOf"),"closed fold detection");
ok(auth.includes("if(target&&closedFold&&!msgErr)putAfter(closedFold)"),
  "success under closed fold, form stays closed");
ok(auth.includes("sec.querySelectorAll(ACTION_BUTTONS)"),
  "fallback finds section save button");
ok(auth.includes("if(scroll&&msgErr&&"),"only errors reopen folds");
ok(auth.includes('el.className="msg inlineMsg busy"'),"busy under button kept");
ok(!auth.includes('target.textContent=t("actionWorking")'),"button text unchanged");
ok(css.includes("summary:focus,button:focus"),"focus rectangle removed");
ok(css.includes("summary:focus-visible"),"keyboard ring on summaries");
ok(css.includes("outline:3px solid var(--th-accent2"),"theme colour ring");
ok(css.includes("border-radius:14px"),"ring follows rounded shape");
console.log("message-placement-focus-569: "+n+" passed");

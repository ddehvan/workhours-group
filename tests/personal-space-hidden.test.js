"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const auth=fs.readFileSync(path.join(__dirname,"..","auth.js"),"utf8");
const app=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8");
const sw=fs.readFileSync(path.join(__dirname,"..","sw.js"),"utf8");
let n=0; function has(s,m){assert.ok(auth.includes(s),m);n++;}
has("var PERSONAL_SPACE_ENABLED = false;","flag off, restore is one change");
has("normalizeSelectedSpace(orgs);","selection normalized to organization");
has('if(!PERSONAL_SPACE_ENABLED&&selectedSpace==="personal") selectedSpace="";',"stored personal selection ignored");
has("(PERSONAL_SPACE_ENABLED ?","picker personal item hidden");
has("return PERSONAL_SPACE_ENABLED ?","backup destination organizations only");
has('backupState.dest=selectedOrgId||(PERSONAL_SPACE_ENABLED?"personal":"");',"no personal backup destination");
has('if(!backupState.dest){ backupStatus(t("noOrgsUser"),true); return; }',"backup/restore recording guarded");
has('if(!o&&!PERSONAL_SPACE_ENABLED)','no-org settings does not open personal space');
assert.ok(app.includes("3.03"),"version bumped");n++;
assert.ok(sw.includes("workhours-group-v142"),"cache bumped");n++;
console.log("personal-space-hidden tests passed:",n);

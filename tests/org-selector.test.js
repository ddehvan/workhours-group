"use strict";
const assert=require("assert"), fs=require("fs"), path=require("path");
const auth=fs.readFileSync(path.join(__dirname,"..","auth.js"),"utf8");
const css=fs.readFileSync(path.join(__dirname,"..","styles.css"),"utf8");
let n=0; function has(s,m){assert.ok(auth.includes(s),m);n++;}
has('id="orgPickerBtn"',"compact current-space combo");
has('id="orgPickerPanel"',"dropdown panel");
has('id="orgSearch"',"search inside panel");
has('data-select-personal',"personal separate option");
has('data-pin-org',"pin stars");
has('pinnedLabel',"pinned group prominent");
has('id="createOrgToggle"',"create collapsed behind button");
has('currentSpace:"Current space"',"EN current space");
has('currentSpace:"فضای فعلی"',"FA current space");
has('currentSpace:"Geçerli alan"',"TR current space");
assert.ok(!auth.includes('class="spaceRow orgRow"'),"no long vertical org rows"); n++;
assert.ok(css.includes(".orgPickerPanel")&&css.includes(".orgItems{max-height:"),"scrollable compact panel"); n++;
console.log("org-selector tests passed:",n);

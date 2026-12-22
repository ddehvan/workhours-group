const fs=require("fs"),assert=require("assert");
for(const [dir,ver] of [["workhours-group","3.68"],["workhours-group-dev","1.81"]]){
 const auth=fs.readFileSync(process.env.HOME+"/workspace/"+dir+"/auth.js","utf8");
 const idx=fs.readFileSync(process.env.HOME+"/workspace/"+dir+"/index.html","utf8");
 assert(idx.includes(ver),dir+" version");
 // periodic: account exists/blocked + app version, every 30s
 assert(auth.includes("setInterval(function () { checkAccountGuard(); checkAppVersion(); }, 30000)"),dir+" 30s periodic");
 assert(auth.includes("WGSupa.checkAccount()"),dir+" account check");
 assert(auth.includes('forceSignOut("deleted")')&&auth.includes('forceSignOut("blocked")'),dir+" kick out");
 assert(auth.includes('fetch("app.js?wg-check="'),dir+" version fetch no-store");
 assert(auth.includes('cache: "no-store"'),dir+" no-store");
 // snapshot before refresh, restore after
 assert(auth.includes("snapshotUpdateState();"),dir+" snapshot before reload");
 assert(auth.includes('addEventListener("controllerchange", snapshotUpdateState)'),dir+" snapshot on SW takeover");
 assert(auth.includes("sectionFoldOpen: sectionFoldOpen"),dir+" open sections saved");
 assert(auth.includes("orgTab: orgTab"),dir+" tab saved");
 assert(auth.includes("scrollY: window.scrollY"),dir+" scroll saved");
 assert(auth.includes('type === "password" || type === "file"'),dir+" no password/file snapshot");
 assert(auth.includes("restoreUpdateState();"),dir+" restore in render");
 assert(auth.includes("entryTabPending=false; entryFocusPending=false;"),dir+" no entry reset after update");
 // never refresh mid photo preview / save
 assert(auth.includes("clockPhotoPreview || clockBusy"),dir+" defer while busy");
 assert(idx.includes("setInterval(function () {")&&idx.includes("swReg.update()"),dir+" SW periodic update");
}
console.log("periodic-check-update ok");
// exact unsaved form: hidden hybrid values, branch ticks, focus/caret, scroll
{
 const auth=fs.readFileSync(process.env.HOME+"/workspace/workhours-group/auth.js","utf8");
 assert(auth.includes('querySelectorAll("input,select,textarea")'),"all fields");
 assert(auth.includes('"branch:" + el.getAttribute("data-branch-check")'),"branch ticks");
 assert(auth.includes("data-choice-label"),"hybrid label sync");
 assert(auth.includes("focusId:")&&auth.includes("setSelectionRange"),"focus and caret");
 assert(auth.includes("window.scrollTo(0, y)"),"scroll position");
}
console.log("exact-form-restore ok");

const fs=require("fs");const auth=fs.readFileSync("auth.js","utf8");let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
ok(auth.includes("function clearActionFeedback()"),"helper exists");
const h=auth.slice(auth.indexOf("function clearActionFeedback"),auth.indexOf("function withTimeout"));
ok(h.includes("msgSeq++"),"invalidates pending busy timer");
ok(h.includes("actionFeedback=null"),"clears busy state");
ok(h.includes('getElementById("actionFeedback")'),"removes busy note");
ok(h.includes("btn.disabled=false"),"re-enables save button");
ok((auth.match(/clearActionFeedback\(\);\s*render\(\);return/g)||[]).length>=3,"all confirm-cancel paths release button");
ok(!auth.includes('actionFeedback=null;\n      if(!await askConfirm(oc("emptyOut")))'),"old stuck owner path gone");
console.log("cancel-emptyout-610",n);

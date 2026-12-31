const fs=require("fs");const auth=fs.readFileSync("auth.js","utf8");let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
ok(auth.includes("function coordSignFix"),"sign fix helper");
ok((auth.match(/coordSignFix\(/g)||[]).length>=7,"stamp+map+save use sign fix");
ok(auth.includes('ctx.direction=rtl?"rtl":"ltr"'),"canvas direction explicit");
ok(auth.includes('askConfirm(oc("emptyOut"))'),"empty out warning");
const css=fs.readFileSync("styles.css","utf8");
ok(css.includes(".msgBoxBackdrop{position:fixed;inset:0;z-index:400"),"confirm above map/photo");
ok(!auth.includes("(r.clock_out?r.lat:null)"),"exit coords not copied from entry");
ok(auth.includes("outWhen&&outS.lat"),"no exit coords without exit");
console.log("minus-emptyout-608",n);

const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
// Rule: only single-inner outer fold loses its inner fold.
ok(auth.includes("clockTableHtml(o,true,true)"),"report clock exception: inner replaces outer");
ok(!auth.includes("reportClockFold"),"report outer fold deleted");
ok(auth.includes('orgTab==="report"||(orgTab==="definitions"'),"in-place keeps inner fold in report");
ok(auth.includes('clockTableHtml(o,false,!!person.can_manage)'),"definitions clock fold only with manual fold");
ok(auth.includes('"memberManualClockFold"'),"manual clock fold kept (two inners)");
ok(auth.includes('"memberPaySettingsFold"'),"pay settings fold kept with pay items");
ok(auth.includes("financialBody?memberNestedFold("),"pay settings single-inner case unwrapped");
ok(auth.includes('id="\'+p+\'Details"')||auth.includes("p+'Details"),"deduction+addition folds kept (two inners)");
ok(auth.includes('memberNestedFold("memberClockFold"'),"outer definitions fold kept");
ok(auth.includes("updateClockTableInPlace"),"in-place update kept");
console.log("no-inner-fold-584",n,"passed");

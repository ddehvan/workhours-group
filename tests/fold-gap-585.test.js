const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");
const css=fs.readFileSync(path.join(root,"styles.css"),"utf8");
let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
ok(css.includes("--panel-gap:12px"),"standard 12px panel gap");
ok(css.includes("details>section.card,details>div.card"),"flattened card inside fold keeps gap");
ok(css.includes(".card.cardWithFolds>details.sectionFold"),"cardWithFolds folds keep gap");
ok(/details\.sectionFold,details\.reportFold,details\.memberOuterFold,details\.memberNestedFold/.test(css),"all fold types gap");
ok(css.includes("margin-bottom:var(--panel-gap)}"),"gap uses standard");
ok(css.includes("details>details:last-child"),"last fold no trailing gap");
console.log("fold-gap-585",n,"passed");

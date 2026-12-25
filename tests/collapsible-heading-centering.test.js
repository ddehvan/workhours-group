const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");const read=f=>fs.readFileSync(path.join(root,f),"utf8");let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
const css=read("styles.css");
ok(css.includes("details.sectionFold:not([open]),details.reportFold:not([open]),details.memberOuterFold:not([open]),details.memberNestedFold:not([open]){display:flex;align-items:center}"),"closed drawer centres summary");
ok(css.includes(".sectionFold>summary>h2,.sectionFold>summary>h3"),"heading selector");
ok(css.includes("display:flex;align-items:center;min-height:54px;margin:0"),"heading vertically centred");
ok(css.includes("align-self:center;line-height:1"),"arrow vertically centred");
ok(read("index.html").includes("Version 4.83"),"version");
ok(read("sw.js").includes("workhours-group-v317"),"cache");
ok(css.includes("details>summary>h2,details>summary>h3,.plainFoldTitle>h2,.plainFoldTitle>h3{margin:0}"),"drawer heading margin standard");
ok(!read("auth.js").includes('<h2 style="margin-top:16px">'),"draft/pending headings raised to standard");
console.log("collapsible-heading-centering",n,"checks passed");

ok(css.includes('details>summary>h2,details>summary>h3,details>summary>.reportHeading,.plainFoldTitle>h2,.plainFoldTitle>h3{transform:translateY(-2px)}'),'heading slightly lower');
ok(css.includes('[dir="rtl"] details>summary>h2'),'FA/AR heading right');
ok(css.includes('[dir="ltr"] details>summary>h2'),'EN heading left');
ok(css.includes('transform:translateY(-1px)'));

ok(css.includes('details>summary{align-items:center}'),'universal summary alignment');
ok(css.includes('details>summary>.reportHeading'),'report heading alignment');
ok(css.includes('.plainFoldTitle>h2'),'plain fold alignment');
ok(css.includes('justify-content:flex-start;text-align:start'),'heading stays at side');

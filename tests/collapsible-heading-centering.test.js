const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");const read=f=>fs.readFileSync(path.join(root,f),"utf8");let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
const css=read("styles.css");
ok(css.includes("details.sectionFold:not([open]),details.reportFold:not([open]),details.memberOuterFold:not([open]),details.memberNestedFold:not([open]){display:flex;align-items:center}"),"closed drawer centres summary");
ok(css.includes(".sectionFold>summary>h2,.sectionFold>summary>h3"),"heading selector");
ok(css.includes("display:flex;align-items:center;min-height:54px;margin:0"),"heading vertically centred");
ok(css.includes("align-self:center;line-height:1"),"arrow vertically centred");
ok(read("index.html").includes("Version 4.77"),"version");
ok(read("sw.js").includes("workhours-group-v311"),"cache");
console.log("collapsible-heading-centering",n,"checks passed");

ok(css.includes('transform:translateY(-3px)'));
ok(css.includes('transform:translateY(-1px)'));

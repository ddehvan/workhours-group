const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");const read=f=>fs.readFileSync(path.join(root,f),"utf8");let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
const css=read("styles.css");
ok(css.includes("details>summary>.reportHeading,.plainFoldTitle>.reportHeading{align-items:flex-start;justify-content:center;text-align:start}"),"sale/report heading at side, vertically centred");
ok(css.includes("details>summary>h2:not(.reportHeading)"),"plain headings use same standard");
ok(css.includes("flex-direction:row;align-items:center;justify-content:flex-start;text-align:start"),"plain heading side and vertical centre");
ok(read("auth.js").includes('reportHeading("h2",t(editing?"saleEdit":"saleAdd")'),"sale heading markup");
ok(read("index.html").includes("Version 4.81"),"version");
ok(read("sw.js").includes("workhours-group-v315"),"cache");
console.log("sale-heading-alignment",n,"checks passed");

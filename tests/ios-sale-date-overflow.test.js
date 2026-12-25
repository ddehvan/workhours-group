const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");const read=f=>fs.readFileSync(path.join(root,f),"utf8");let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};
const css=read("styles.css");
ok(css.includes('input[type="date"],input[type="time"]{display:block;width:100%;max-width:100%;min-width:0;min-height:52px;box-sizing:border-box;margin-inline:0;-webkit-appearance:none;appearance:none}'),"iOS date/time cannot overflow card");
ok(css.includes('input[type="date"]::-webkit-date-and-time-value{text-align:left}'),"iOS date value alignment");
ok(read("auth.js").includes('id="saleDate" type="date"'),"sale date field exists");
ok(read("index.html").includes("Version 4.79"),"version");
ok(read("sw.js").includes("workhours-group-v313"),"cache");
console.log("ios-sale-date-overflow",n,"checks passed");

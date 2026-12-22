const fs=require("fs"),assert=require("assert");
for(const dir of ["workhours-group","workhours-group-dev"]){
 const s=fs.readFileSync(process.env.HOME+"/workspace/"+dir+"/auth.js","utf8");
 for(const x of ["clockTableHtml","clockWeekly","clockBiweekly","clockMonthly","data-clock-period","data-clock-nav","reportRecords(o.id,range.from,range.to,null,uid)"]) assert(s.includes(x),dir+" "+x);
}
console.log("clock-table ok");

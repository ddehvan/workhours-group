const fs=require("fs"),assert=require("assert");
for(const dir of ["workhours-group","workhours-group-dev"]){
 const a=fs.readFileSync(process.env.HOME+"/workspace/"+dir+"/auth.js","utf8");
 const c=fs.readFileSync(process.env.HOME+"/workspace/"+dir+"/styles.css","utf8");
 for(const x of ["clockPeriodBar","clockPeriodNav","clockNavBtn","clockPeriodRange","periodShortLabel","aria-pressed","data-clock-period","data-clock-nav"]) assert(a.includes(x),dir+" auth "+x);
 for(const x of [".clockPeriodBar{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))",".clockPeriodNav{grid-template-columns:38px minmax(0,1fr) 38px"]) assert(c.includes(x),dir+" css "+x);
 assert(a.includes('navRtl?"›":"‹"')&&a.includes('navRtl?"‹":"›"'),dir+" rtl arrows");
 assert(!c.includes("clockNavBtn span{transform:translateY(-1px) scaleX"),dir+" no double flip");
 assert(!a.includes('<div class="clockPeriods">'),dir+" old period row remains");
}
console.log("compact-period-controls ok");

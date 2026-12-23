const fs=require("fs"),assert=require("assert");
for(const dir of ["workhours-group","workhours-group-dev"]){
 const c=fs.readFileSync(process.env.HOME+"/workspace/"+dir+"/styles.css","utf8");
 for(const x of ["#reportClockDetails>summary>.reportHeading>span{display:block;white-space:nowrap","#reportClockDetails>summary .reportHeadingName{display:block;white-space:nowrap",".clockPeriodNav{grid-template-columns:38px minmax(0,1fr) 38px;gap:6px}",".clockPeriodRange{min-width:0;overflow:hidden","nested boxes were narrow","margin-inline-start:0;padding:12px 10px",".clockRecord{padding:10px 8px}"]) assert(c.includes(x),dir+" "+x);
}
console.log("tidy-hours-heading ok");

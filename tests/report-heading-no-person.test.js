const fs=require('fs'),path=require('path');
const here=path.join(__dirname,'..');
const isDev=here.endsWith('workhours-group-dev');
const main=isDev?path.join(here,'..','workhours-group'):here;
const dev=isDev?here:path.join(here,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [main,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 // Davoud Dec 30: «در گزارش حقوق و فروش هم لازم نیست عضو انتخاب شده بیاد»
 ok(auth.includes('memberNestedFold("reportPayFold",\n          t("reportPayOf"),'),dir+' pay fold heading has no person suffix');
 ok(!auth.includes('t("reportPayOf")+'),dir+' no name appended to pay report title');
 // other report fold headings: clock inner + pay items view-only carry no name
 ok(auth.includes('viewOnly||person.is_self?"":reportPersonName(o)'),dir+' clock report heading no name in view-only');
 ok(auth.includes("'<summary>'+reportHeading(\"h3\",title,\"\")+"),dir+' pay items report heading no name in view-only');
 // name kept where needed: sale/manual edit forms in تعاریف
 ok(auth.includes('reportHeading("h2",t(editing?"saleEdit":"saleAdd"),person.is_self?"":reportPersonName(o))'),dir+' sale form keeps person name');
 // single-line closed height rule applies to report folds
 ok(css.includes('details.reportFold:not([open]){height:56px')||css.includes('details.reportFold:not([open]),'),dir+' closed fold exact height rule');
}
console.log('report-heading-no-person',n,'checks passed');

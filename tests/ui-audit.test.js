const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(!a.includes('accessPersonSettings"><h3>'),'no duplicate access title inside fold');
 ok(!a.includes('userFinancialSettings"><h3>'),'no duplicate financial-edit title inside fold');
 ok(a.includes('memberListTitle:"فهرست اعضا"'),'member list title distinct from outer');
 ok(a.includes('(clockBody?memberNestedFold("memberClockFold"'),'empty clock fold omitted');
 ok(a.includes('(salesBody?memberNestedFold("memberSalesFold"'),'empty sales fold omitted');
 ok(!a.includes('memberFinancialFold')&&a.includes('financialBody+'),'pay items direct, no outer financial fold');
 ok(a.includes('accessBody.indexOf("accessPersonTypeChoice")>=0'),'empty access fold omitted');
 ok(!a.includes('esc(t("reportTab"))+\'</h2><label'),'no duplicate report title on person card');
 ok(a.includes('orgTab==="access")')&&a.includes('"definitions":tabs[0][0]'),'stale access tab goes to definitions');
 ok(a.includes('data-no-fold="1"><h2>\'+esc(t("clockTitle"))'),'clock top panel main, not fold');
}
console.log('ui-audit',n,'checks passed');

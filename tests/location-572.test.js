"use strict";
const fs=require("fs");
let n=0;
function ok(c,m){n++;if(!c){console.error("FAIL",m);process.exit(1);}}
for(const [root,ver] of [["/home/hatch/workspace/workhours-group","5.75"],["/home/hatch/workspace/workhours-group-dev","3.83"]]){
  const auth=fs.readFileSync(root+"/auth.js","utf8");
  const client=fs.readFileSync(root+"/supabase-client.js","utf8");
  const sql=fs.readFileSync(root+"/supabase/org-branch-location.sql","utf8");
  ok(JSON.parse(fs.readFileSync(root+"/version.json","utf8")).version===ver,root+" version "+ver);
  // 14 languages carry the location strings
  const seg=auth.slice(auth.indexOf("var LOCATION_STR"),auth.indexOf("var FEEDBACK_STR"));
  for(const lang of ["en","fa","tr","fr","az","es","ru","ar","pa","hi","zh","it","tl","uk"])
    ok(new RegExp("\\n    "+lang+":\\{locationTitle").test(seg),root+" LOCATION_STR "+lang);
  ok(seg.includes('locationTitle:"کشور و استان"'),root+" fa title");
  // org default + branch override inheritance
  ok(auth.includes("payroll_rules.location"),root+" org location stored");
  ok(auth.includes("function branchLocationRaw"),root+" branch raw");
  ok(auth.includes("branchLocationRaw(b)||orgLocation(o)"),root+" branch inherits org");
  ok(auth.includes('locationEditorHtml("branchLocation",branchLocationRaw(editingBranch)'),root+" branch editor in branch form");
  ok(auth.includes('t("payPeriodInheritOrg")'),root+" inherit label reused");
  ok(auth.includes("locationSettingsHtml(o)+payPeriodSettingsHtml(o)"),root+" org fold in definitions");
  ok(auth.includes('id="orgLocationSave"'),root+" org save button");
  ok(auth.includes('"#orgPayPeriodSave,#orgLocationSave,#orgWorkingHoursSave,"'),root+" feedback under org save");
  ok(auth.includes('locationEditorHtml("newOrgLocation"'),root+" create org fields");
  ok(auth.includes('locationEditorHtml("editOrgLocation-"+id'),root+" edit org fields");
  ok(auth.includes("locationSummary(effectiveBranchLocation(o,b))"),root+" branch list effective");
  ok(auth.includes("CA_REGIONS")&&auth.includes('"ON","Ontario"'),root+" Canada provinces");
  ok(auth.includes("US_REGIONS")&&auth.includes('"NY","New York"'),root+" USA states");
  ok(auth.includes("RegionFree"),root+" other country free region");
  ok(auth.includes("setBranchLocation(branchId,branchLoc)"),root+" single branch save chain");
  ok(auth.includes('e.branchPart="location"'),root+" partial failure named");
  ok(client.includes("/rest/v1/rpc/set_org_location"),root+" client org rpc");
  ok(client.includes("/rest/v1/rpc/set_branch_location"),root+" client branch rpc");
  ok(sql.includes("add column if not exists location jsonb"),root+" sql column");
  ok(sql.includes("set_org_location")&&sql.includes("set_branch_location"),root+" sql rpcs");
  ok(sql.includes("can_set_pay_period"),root+" sql role guard");
  // pure helper behaviour, extracted from the real code
  const helpers=auth.slice(auth.indexOf("var LOCATION_COUNTRIES"),auth.indexOf("function locationSettingsHtml"));
  const fn=new Function("lang","t","esc","choiceHtml","hybridChoiceHtml",
    helpers+";return {normalizeLocation,orgLocation,branchLocationRaw,effectiveBranchLocation,locationSummary};");
  const h=fn(()=>"en",k=>k,s=>String(s),()=>"",()=>"");
  ok(h.normalizeLocation({country:"ca",region:"ON"}).country==="CA",root+" normalize country");
  ok(h.normalizeLocation({country:"Canada"})===null,root+" reject bad country");
  ok(h.orgLocation({payroll_rules:{}}).region==="ON",root+" org default CA/ON");
  const org={payroll_rules:{location:{country:"CA",region:"BC"}}};
  ok(h.effectiveBranchLocation(org,{location:null}).region==="BC",root+" branch follows org BC");
  ok(h.effectiveBranchLocation(org,{location:{country:"US",region:"NY"}}).country==="US",root+" branch override US");
  ok(h.locationSummary({country:"CA",region:"ON"}).includes("Ontario"),root+" summary readable");
}
console.log("location-572: "+n+" checks passed");

const fs=require('fs'),path=require('path');let n=0;
const ok=(c,m)=>{if(!c)throw new Error(m);n++;};
for(const dir of ['..','../../workhours-group-dev']){
 const s=fs.readFileSync(path.join(__dirname,dir,'auth.js'),'utf8');
 ok(s.includes('payItemSectionHtml(o,person,"deduction",viewOnly)'),dir+' deduction fold');
 ok(s.includes('payItemSectionHtml(o,person,"addition",viewOnly)'),dir+' addition fold');
 ok(!s.includes('hybridChoiceHtml("payItemType"'),dir+' no shared type combo');
 ok(s.includes('id="deductionTotalAmount"')&&s.includes('id="deductionMonths"'),dir+' deduction installment fields');
 ok(!s.includes('additionTotalAmount')&&!s.includes('additionMonths'),dir+' addition has no installment fields');
 ok(s.includes('data-save-pay-item'),dir+' separate save buttons');
 ok(s.indexOf('var title=((document.getElementById(p+"Title")')<s.indexOf('payItemBusy=true;render();\n    WGSupa.savePayItem'),dir+' fields read before render');
 ok(s.includes('WGSupa.savePayItem(editingPayItemId||null,person,type,'),dir+' type passed directly');
}
console.log('pay-items-separate',n,'checks passed');

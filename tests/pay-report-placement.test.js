const fs=require('fs'),path=require('path');let n=0;const ok=(c,m)=>{if(!c)throw Error(m);n++};
for(const d of ['workhours-group','workhours-group-dev']){const s=fs.readFileSync(path.join(__dirname,'..','..',d,'auth.js'),'utf8');
const i=s.indexOf('reportFinancialReportsFold'),seg=s.slice(i,i+900);
ok(seg.indexOf('reportPayFold')>0&&seg.indexOf('reportPayFold')<seg.indexOf('reportSalesFold'),d+' pay before sales, both under financial reports');
ok(seg.includes('ownPayReportHtml(o,"summary")')&&seg.includes('ownPayReportHtml(o,"sales")'),d+' split');
ok(s.includes('if(part==="sales")return saleHtml'),d+' sales only list');}
console.log('pay-report-placement',n,'checks passed');

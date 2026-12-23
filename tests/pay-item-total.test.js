const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');let n=0;
function ok(c,m){assert.ok(c,m);n++}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const client=fs.readFileSync(path.join(dir,'supabase-client.js'),'utf8');
 ok(auth.includes('deductionTotalAmount'),'total field');
 ok(auth.includes('مبلغ کل (اختیاری)'),'fa total');
 ok(auth.includes('payItemSchedule(r)'),'schedule');
 ok(auth.includes('Math.ceil((total-0.0000001)/monthly)'),'auto count');
 ok(auth.includes('schedule.final'),'final remainder');
 ok(auth.includes('payItemAmountInRange'),'range amount');
 ok(auth.includes('payItemScheduleText(o,r)'),'schedule shown');
 ok(auth.includes('payItemByMonths')&&auth.includes('تعداد ماه را وارد می‌کنم'),'choose months');
 ok(auth.includes('final<100'),'small remainder merges previous');
 ok(auth.includes('installment_count'),'months stored');
 ok(auth.includes('totalAmount=isDed&&recurring&&totalText'),'optional total');
 ok(client.includes('p_total_amount'),'client total');
}
const sql=fs.readFileSync(path.join(root,'supabase/pay-item-total.sql'),'utf8');
ok(sql.includes('total_amount numeric'),'sql column');
ok(sql.includes('records_total_amount_check'),'sql check');
ok(sql.includes('p_total_amount numeric'),'sql save param');
ok(sql.includes('list_report_pay_items'),'sql list total');
ok(sql.includes('installment_count integer'),'sql months');
ok(!sql.includes('--'),'comment free');
ok(sql.split('\n').every(x=>x.length<=38),'short lines');
for(const f of ['pay-items.sql','report-pay-items.sql','schema.sql','setup.sql'])
 ok(fs.readFileSync(path.join(root,'supabase',f),'utf8').includes('records_total_amount_check'),f+' canonical');
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.98'),'version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v237'),'cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 2.11'),'dev version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v112'),'dev cache');
console.log('pay-item-total',n,'checks passed');

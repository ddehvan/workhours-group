const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
function near(a,b,m){ok(Math.abs(a-b)<0.005,m+' got '+a+' want '+b)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const client=fs.readFileSync(path.join(dir,'supabase-client.js'),'utf8');
 const idx=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 const isDev=dir===dev;
 ok(idx.includes(isDev?'DEV 3.59':'Version 5.51'),'version '+(isDev?'DEV':'main'));
 const m=a.match(/var SALE_DELIVERY_STR=(\{.*?\});\n/);
 ok(m,'delivery strings');
 const strings=JSON.parse(m[1]);
 ok(Object.keys(strings).length===14,'14 languages');
 for(const [lang,s] of Object.entries(strings))
  for(const k of ['saleDelivery','saleHasDelivery','saleDeliveryInvalid','saleCommissionBase'])
   ok(s[k]&&s[k].length>1,lang+' '+k);
 ok(strings.fa.saleHasDelivery==='دلیوری دارد','fa checkbox label');
 // Real calculation functions from auth.js.
 const fns=['payNum','paySaleTax','paySaleBase','paySaleCommission']
  .map(name=>{
   const mm=a.match(new RegExp('function '+name+'\\([\\s\\S]*?\\n  \\}'));
   ok(mm,'fn '+name);return mm[0];}).join('\n');
 const ctx={};vm.createContext(ctx);vm.runInContext(fns,ctx);
 // Davoud example: total 1945.52, tax included 13%, delivery 70
 // pre-tax, 2% => base 1651.70, commission 33.03.
 const card={amount:1945.52,cash:false,delivery:70,commission_pct:2};
 near(ctx.paySaleBase(card,13),1651.70,'card base');
 near(ctx.paySaleCommission(card,{taxRate:13,percent:2}),33.03,'card commission');
 // Delivery carries tax: removing delivery with its tax (79.10)
 // from the total, then tax, equals the same base. Not double
 // counted, and delivery tax is not left in the base.
 near((1945.52-70*1.13)/1.13,ctx.paySaleBase(card,13),'delivery tax equivalence');
 ok(ctx.paySaleBase(card,13)<1945.52/1.13-70+0.005,'delivery tax not left in base');
 ok(ctx.paySaleBase(card,13)>1945.52/1.13-70*1.13,'delivery tax not double counted');
 // Cash/no-tax: base = total - delivery.
 near(ctx.paySaleBase({amount:1000,cash:true,delivery:70},13),930,'cash base');
 near(ctx.paySaleCommission({amount:1000,cash:true,delivery:70,commission_pct:2},
  {taxRate:13,percent:2}),18.60,'cash commission');
 // Delivery 0 / missing: unchanged from before.
 near(ctx.paySaleBase({amount:1945.52,cash:false,delivery:0},13),
  1945.52/1.13,'delivery zero unchanged');
 near(ctx.paySaleBase({amount:1945.52,cash:false},13),
  1945.52/1.13,'old sale no delivery unchanged');
 near(ctx.paySaleBase({amount:500,cash:true},13),500,'cash old unchanged');
 // Never below zero.
 near(ctx.paySaleBase({amount:100,cash:true,delivery:150},13),0,'base floor');
 // Form: checkbox gates textbox, edit starts ticked, preview live.
 ok(a.includes('id="saleHasDelivery"'),'has-delivery checkbox');
 ok(a.includes('id="saleDeliveryWrap"'),'delivery wrap');
 ok(a.includes('editing&&payNum(editing.delivery)>0?" checked":""'),'edit ticked');
 ok(a.includes('id="saleDelivery" type="number" min="0"'),'delivery input');
 ok(a.includes('id="salePreview"'),'preview box');
 ok(a.includes('id="salePreviewBase"')&&a.includes('id="salePreviewCommission"'),'preview values');
 ok(a.includes('function updateSalePreview()'),'preview updater');
 ok(a.includes('"saleHasDelivery"'),'preview listener checkbox');
 ok(a.includes('deliveryWrap.hidden=!(hasDelivery&&hasDelivery.checked)'),'untick hides');
 ok(a.includes('hasDeliveryEl&&hasDeliveryEl.checked'),'untick saves zero');
 // Validation: negative / larger than pre-tax rejected in place.
 ok(a.includes('delivery>salePreTax+0.005'),'too large rejected');
 ok(a.includes('fieldError("saleDelivery",t("saleDeliveryInvalid"))'),'field error');
 // Stored on the record and sent to the RPC.
 ok(a.includes('amount:amount,delivery:delivery'),'row delivery');
 ok(client.includes('p_delivery: delivery == null ? 0 : Number(delivery)'),'rpc delivery');
 // Shown in sales list when > 0.
 ok(a.includes('payNum(r.delivery)>0'),'list delivery shown');
}
const sql=fs.readFileSync(path.join(root,'supabase/sale-delivery.sql'),'utf8');
ok(!sql.includes('--'),'comment-free SQL');
ok(sql.split('\n').every(x=>x.length<=56),'short SQL lines');
ok(sql.includes('add column if not exists delivery'),'column idempotent');
ok(sql.includes('records_delivery_check'),'check constraint');
ok(sql.includes('p_delivery numeric'),'rpc delivery param');
ok(sql.includes('delivery = v_delivery'),'rpc update delivery');
ok(sql.includes('v_delivery > v_pretax + 0.005'),'rpc too large rejected');
console.log('sale-delivery tests passed:',n);

const fs=require('fs'),path=require('path');
let n=0;function ok(c,m){n++;if(!c)throw new Error(m);}
for(const dir of ['..','../../workhours-group-dev']){
 const auth=fs.readFileSync(path.join(__dirname,dir,'auth.js'),'utf8');
 const client=fs.readFileSync(path.join(__dirname,dir,'supabase-client.js'),'utf8');
 ok(auth.includes('id="saleCommission"'),dir+' commission field');
 ok(auth.includes('max="\'+')&&auth.includes('commissionCap'),dir+' max cap');
 ok(auth.includes('commissionValue=editing')&&auth.includes(':commissionCap'),dir+' default cap');
 ok(auth.includes('commissionPct>commissionCap'),dir+' client validation');
 ok(auth.includes('commission_pct:commissionPct'),dir+' own sale saves pct');
 ok(auth.includes('r.commission_pct==null?pay.percent'),dir+' report per-sale pct');
 ok(client.includes('p_commission_pct'),dir+' report sale rpc pct');
 ok(auth.includes('clampCommission'),dir+' commission clamp');
 ok(auth.includes('addEventListener("beforeinput"'),dir+' commission beforeinput block');
 ok(auth.includes('addEventListener("input", clampCommission)'),dir+' commission input clamp');
 ok(auth.includes('commissionInput.value = lastValidCommission'),dir+' commission paste/type reverts');
 ok(auth.includes('addEventListener("paste"'),dir+' commission paste blocked');
 ok(auth.includes('commissionPct>commissionCap'),dir+' save error above cap');
}
const sql=fs.readFileSync(path.join(__dirname,'../supabase/sale-commission-cap.sql'),'utf8');
ok(sql.includes('add column if not exists\ncommission_pct'),'column');
ok(sql.includes('guard_sale_commission_cap'),'trigger');
ok(sql.includes("raise exception\n'commission_above_cap'"),'server reject above cap');
ok(sql.includes('new.commission_pct := v_cap'),'null defaults cap');
ok(sql.includes('commission_cap numeric'),'report people cap');
ok(sql.includes('p_commission_pct > v_cap'),'rpc cap');
ok(sql.includes('if auth.uid() is null'),'guard own sale null auth bypass');
ok(sql.includes('is distinct from auth.uid()'),'guard own sale null-safe compare');
ok(sql.indexOf('public.guard_own_sale()')<sql.indexOf('update public.records r'),'fixed guard before backfill');
ok(sql.includes("'app.own_sale','1',true"),'backfill own sale flag');
for(const f of ['schema.sql','setup.sql','report-other-user.sql','own-sale.sql']){
 const s=fs.readFileSync(path.join(__dirname,'../supabase',f),'utf8');
 ok(s.includes('guard_sale_commission_cap'),f+' canonical cap');
 ok(!s.includes('or v_row.user_id <> auth.uid()'),f+' no old guard');
}
console.log('sale-commission-cap',n,'checks passed');

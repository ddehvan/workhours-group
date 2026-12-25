const fs=require('fs'),path=require('path');
let n=0;function ok(c,m){n++;if(!c)throw new Error(m);}
for(const dir of ['..','../../workhours-group-dev']){
 const auth=fs.readFileSync(path.join(__dirname,dir,'auth.js'),'utf8');
 const client=fs.readFileSync(path.join(__dirname,dir,'supabase-client.js'),'utf8');
 ok(auth.includes('SPECIAL_COMMISSION_STR'),'14-language strings '+dir);
 for(const lang of ['en','fr','tr','fa','az','es','ru','ar','pa','hi','zh','it','tl','uk'])
   ok(auth.includes('"'+lang+'":{"specialCommission"'),'lang '+lang+' '+dir);
 ok(auth.includes('specialCommissionHtml(o)'),'definitions panel '+dir);
 ok(auth.includes('hybridChoiceHtml("specialCommissionBranch"'),'branch or org scope '+dir);
 ok(auth.includes('id="specialCommissionFrom"')&&auth.includes('id="specialCommissionTo"'),'date range '+dir);
 ok(auth.includes('effectiveSaleCommissionCap(o,person,date,branchId)'),'save uses effective cap '+dir);
 ok(auth.includes('refreshSaleCommissionCap'),'date branch refresh cap '+dir);
 ok(auth.includes('value>cap||value===oldCap'),'default follows cap, decrease kept '+dir);
 ok(auth.includes('commissionPct>commissionCap'),'cannot increase above special '+dir);
 ok(!auth.includes('placeholder="4"'),'empty form no sample percent '+dir);
 ok(!auth.includes('tomorrowKey'),'empty form no sample date '+dir);
 ok(auth.includes('editing?editing.starts_on:""'),'from date empty when new '+dir);
 ok(auth.includes('editing?editing.ends_on:""'),'to date empty when new '+dir);
 ok(auth.includes('value:"__none"'),'scope empty when new '+dir);
 ok(auth.includes('specialCommissionScopeRequired'),'scope required '+dir);
 ok(auth.includes('!percentText||!isFinite(percent)'),'percent required not zero '+dir);
 ok(client.includes('list_special_commissions'),'list rpc '+dir);
 ok(client.includes('save_special_commission'),'save rpc '+dir);
 ok(client.includes('delete_special_commission'),'delete rpc '+dir);
}
const sql=fs.readFileSync(path.join(__dirname,'../supabase/special-commission.sql'),'utf8');
ok(sql.includes('create table if not exists public.special_commissions'),'table');
ok(sql.includes('branch_id uuid references public.branches'),'branch scope');
ok(sql.includes('starts_on date')&&sql.includes('ends_on date'),'dates');
ok(sql.includes('(s.branch_id is not null) desc'),'branch wins org');
ok(sql.includes('effective_sale_commission_cap'),'effective cap');
ok(sql.includes('new.commission_pct > v_cap'),'server cannot increase');
ok(sql.includes('p_commission_pct > v_cap'),'report rpc cannot increase');
ok(sql.includes('can_manage_special_commission'),'manager financial only');
for(const f of ['schema.sql','setup.sql']){
 const s=fs.readFileSync(path.join(__dirname,'../supabase',f),'utf8');
 ok(s.includes('public.special_commissions'),f+' canonical');
 ok(s.includes('guard_sale_commission_cap'),f+' guard');
}
ok(sql.includes('branch_key uuid generated always'),'plain branch_key unique scope');
ok(sql.includes('on conflict (org_id, branch_key, starts_on, ends_on)'),'plain on conflict target');
ok(!sql.includes('org_id,\n    coalesce(branch_id'),'no expression unique index');
ok(sql.includes("('records','commission_pct','numeric')"),'live records.commission_pct ensured');
ok(sql.includes("to_regprocedure('public.sale_commission_cap(uuid,uuid)')"),'helper created only if missing');
ok(sql.includes('static snapshot'),'sale percent is static snapshot');
console.log('special-commission',n,'checks passed');

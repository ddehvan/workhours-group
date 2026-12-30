const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 const start=a.indexOf('function saveOwnSale()');
 const end=a.indexOf('async function deleteOwnSale',start);
 ok(start>0&&end>start,'saveOwnSale found');
 const fn=a.slice(start,end);
 ok(fn.includes('orgTab==="definitions"||orgTab==="report"'),
   'member form tab recognised');
 // Closed drawers: one line, identical height, override wins.
 ok(/details\.memberNestedFold:not\(\[open\]\)\{[^}]*height:56px;min-height:56px;max-height:56px;box-sizing:border-box/.test(css),
   'closed drawer single-line height');
 ok(css.lastIndexOf('height:56px;min-height:56px;max-height:56px;box-sizing:border-box')>
    css.indexOf('min-height:88px'),'height override after old tall rule');
 ok(css.includes('.memberNestedFold>summary{min-height:0;align-items:center}'),
   'summary no tall minimum');

 function run(opts){
  const calls={report:[],insert:[],update:[],errors:[]};
  const fields={
   saleDate:{value:'2026-12-19'},saleAmount:{value:'1945.54'},
   saleBranch:{value:'branch1'},saleHasDelivery:{checked:true},
   saleDelivery:{value:'70'},saleCommission:{value:String(opts.pct)},
   saleKind:{value:'card'},saleInvoice:{value:'S00791'}};
  const member={is_self:false,can_manage:true,user_id:'member1',
   membership_id:'membership1'};
  const ctx={
   document:{getElementById:id=>fields[id]||null},
   activeOrg:()=>({id:'org1'}),canClock:()=>true,
   clockParseKey:()=>0,friendly:e=>String(e),
   selectedReportPerson:()=>member,
   effectiveSaleCommissionCap:(o,person)=>person.is_self?5:2,
   saleTaxRateFor:()=>13,
   paySaleTax:(r,rate)=>r.amount-r.amount/(1+rate/100),
   reportBranchRows:()=>[{id:'branch1'}],
   branchScopeRows:()=>[{id:'branch1'}],
   fieldError:(id,msg)=>calls.errors.push([id,msg]),
   t:k=>k==='saleCommissionRequired'?'cap {cap}':k,
   render:()=>{},loadClockRows:()=>Promise.resolve(),
   WGSupa:{user:()=>({id:'self1'}),
    saveReportSale:(...args)=>{calls.report.push(args);
     return Promise.resolve();},
    insertRecord:row=>{calls.insert.push(row);
     return Promise.resolve();},
    updateOwnSale:(id,row)=>{calls.update.push([id,row]);
     return Promise.resolve();}},
   editingSaleId:opts.editing||'',saleBusy:false,
   orgTab:opts.tab,msg:'',msgErr:false,msgSeq:0,lastActionSection:''};
  vm.createContext(ctx);
  vm.runInContext(fn+';saveOwnSale();',ctx);
  return calls;
 }
 // Davoud screenshot: definitions, member cap 2, percent 2 passes
 // and saves for the member, not self (whose cap was 0).
 let c=run({tab:'definitions',pct:2});
 ok(c.errors.length===0,'member 2% accepted '+JSON.stringify(c.errors));
 ok(c.report.length===1&&c.report[0][1]==='membership1',
   'saveReportSale for member');
 ok(c.report[0][8]===70,'delivery passed');
 ok(c.insert.length===0,'not saved as own sale');
 // Above member cap still rejected, message carries member cap.
 c=run({tab:'definitions',pct:3});
 ok(c.errors.length===1&&c.errors[0][1]==='cap 2',
   'above member cap rejected with member cap');
 ok(c.report.length===0,'nothing saved above cap');
 // Editing a member sale from definitions uses member path.
 c=run({tab:'definitions',pct:2,editing:'sale1'});
 ok(c.report.length===1&&c.report[0][0]==='sale1',
   'member edit via saveReportSale');
 // Own sale in clock tab stays self even if a member is selected.
 c=run({tab:'clock',pct:2});
 ok(c.errors.length===0,'own sale accepted');
 ok(c.insert.length===1&&c.report.length===0,'own sale self insert');
}
console.log('member-sale-save tests passed:',n);

const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(a.includes('function scrollToEditBox(el)'),'helper exists '+dir);
 ok(a.includes('openFoldAncestors(el)'),'opens folds');
 ok(a.includes('el.focus({preventScroll:true})'),'focuses box');
 for(const sel of ['#saleCard','#manualClockCard','#additionCard','#deductionCard',
   '#addBranchFold','.memberEditForm','.orgEditForm','#userFinancialSettings',
   '#customRolesSettings'])
   ok(a.includes('scrollToEditSelector("'+sel+'")')||
      a.includes('scrollToEditSelector(row&&row.type==="addition"?"#additionCard":"#deductionCard")'),
      'edit scrolls to '+sel+' '+dir);
 ok(a.includes('if(sec)scrollToEditBox(sec);'),'draft/pending edit scrolls');
 ok(!/data-edit-(branch|member|org|financial|custom-role)[\s\S]{0,200}?render\(\);\};/.test(a.replace(/scrollToEditSelector\([^)]*\)/g,'X')),
    'no edit handler left without scroll '+dir);
}
console.log('edit-scroll',n,'checks passed');

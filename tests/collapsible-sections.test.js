const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 ok(auth.includes('function applyCollapsibleSections()'),'all headings fold');
 ok(auth.includes('section.card h2,section.card h3,div.card h2,div.card h3,section.hero h2'),'every card heading');
 ok(auth.includes('applyCollapsibleSections();\n    bind();'),'applied before binding');
 ok(auth.includes('sectionFoldOpen[item.key]=details.open'),'open state survives rerender');
 ok(!auth.includes('"clockCard","\n      "reportPersonCard"'),'no primary section starts open');
 ok(auth.includes('every fold starts\n     closed'),'all folds closed by default');
 ok(auth.includes('id==="saleCard")return !!editingSaleId'),'sale edit starts open');
 ok(auth.includes('id==="manualClockCard")return !!editingManualClockId'),'manual edit starts open');
 ok(!auth.includes('id==="userCard"&&ordinal===1'),'profile fold also starts closed');
 ok(auth.includes('function captureFoldState()'),'fold state captured before rerender');
 ok(auth.includes('function render() {\n    captureFoldState();'),'tab switch keeps opened section open');
 ok(auth.includes('reportClockOpen=!!el.open'),'report fold state captured');
 ok(auth.includes('openFoldAncestors(el)'),'message opens its fold');
 ok(auth.includes('openFoldAncestors(f)'),'field error opens its fold');
 ok(auth.includes('data-save-access-card'),'access save stays outside photo/location folds');
 ok(auth.includes('function listPage(kind,rows,keepId)'),'list paging helper');
 for(const kind of ['myInvites','branches','draftInvites','pendingInvites'])
  ok(auth.includes('listPage("'+kind+'"'),kind+' show more');
 ok(auth.includes('data-list-more'),'show more button');
 ok(auth.includes('listShown[key]=(listShown[key]||REPORT_PAGE)+REPORT_PAGE'),'show more adds ten');
 ok(css.includes('.sectionFold>summary'),'fold heading styling');
 ok(css.includes('.sectionFold[open]>summary::after'),'open arrow');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.71'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v210'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.84'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v85'),'DEV cache');
console.log('collapsible-sections',n,'checks passed');

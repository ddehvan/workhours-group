const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const s=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 ok(a.includes('function flattenDoubleCards()'),dir+' flatten exists');
 ok(a.includes('unwrapSingleNestedFolds();\n    flattenDoubleCards();'),dir+' flatten runs after foldify/unwrap');
 ok(a.includes('"foldWrapCard":"cardWithFolds"'),dir+' wrapper vs mixed decided');
 ok(s.includes('.card.foldWrapCard,.hero.foldWrapCard{background:transparent;border:0'),dir+' wrapper card flat');
 ok(s.includes('.card.foldWrapCard>details.memberOuterFold'),dir+' اعضای مجموعه single card');
 ok(s.includes('.card.foldWrapCard>details.memberNestedFold'),dir+' دسترسی‌ها single card');
 ok(s.includes('.card.foldWrapCard>details.sectionFold'),dir+' بخش‌ها single card');
 ok(s.includes('.card.cardWithFolds>details.sectionFold'),dir+' mixed card inner fold flat');
 ok(s.includes('#authCard>details.memberNestedFold{margin-inline-start:0}'),dir+' top folds no indent');
 /* every card site in auth.js is covered by the generic audit:
    no card markup may hard-code a second visible card class */
 ok(!/class="card [^"]*card"/.test(a),dir+' no double card class in markup');
}
console.log('no-box-in-box',n,'checks passed');

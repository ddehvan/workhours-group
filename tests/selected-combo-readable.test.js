const fs=require('fs'),path=require('path');let n=0;const ok=(c,m)=>{if(!c)throw Error(m);n++};
for(const d of ['workhours-group','workhours-group-dev']){
 const css=fs.readFileSync(path.join(__dirname,'..','..',d,'styles.css'),'utf8');
 const auth=fs.readFileSync(path.join(__dirname,'..','..',d,'auth.js'),'utf8');
 ok(css.includes('.hybridChoiceItem.sel .choiceItemText strong')&&css.includes('color:#064e5a'),d+' selected name dark');
 ok(auth.includes('t("reportPerson"),null,true'),d+' report person search forced');
 ok(auth.includes('t("manualClockPerson"),null,true'),d+' manual person search forced');
 ok(auth.includes('t("accessPerson"),null,true'),d+' access person search forced');
}
console.log('selected-combo-readable',n,'checks passed');

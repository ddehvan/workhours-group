const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(css.includes('.clockRecords{display:flex;flex-direction:column'),'records stacked, no cramped table');
 ok(css.includes('.clockRecord{border:1.5px'),'roomy record card');
 ok(!auth.includes('<colgroup>'),'six-column table removed');
 ok(auth.includes('class="clockRecord"'),'record card rendered');
 ok(css.includes('.clockPunchPhoto img{display:block;width:100%'),'direct photo fills half card');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.76'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v215'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.89'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v90'),'DEV cache');
console.log('clock-table-rtl',n,'checks passed');

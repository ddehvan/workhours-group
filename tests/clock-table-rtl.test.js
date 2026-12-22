const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(css.includes('.clockTableWrap{width:100%;overflow:visible}'),'no horizontal overflow');
 ok(css.includes('table-layout:fixed')&&css.includes('min-width:0'),'fixed full-width table');
 ok(!css.includes('.clockTableWrap table{min-width:520px}'),'old 520px minimum removed');
 ok(css.includes('.clockTableWrap .smallBtn{width:100%'),'photo button fits its column');
 ok(css.includes('width:min(52px,100%)'),'photo thumbnail fits its column');
 ok(auth.includes('<colgroup><col style="width:22%"><col style="width:13%"><col style="width:13%"><col style="width:11%"><col style="width:19%"><col style="width:22%"></colgroup>'),'all six columns sized');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.41'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v180'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.54'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v55'),'DEV cache');
console.log('clock-table-rtl',n,'checks passed');

const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const s=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 ok(s.includes('details.memberNestedFold:not([open]){min-height:54px;box-sizing:border-box}'),dir+' uniform closed drawer height');
 ok(s.includes('#roleDefaultsSettings>.memberNestedFold{border-top:2.5px solid'),dir+' دسترسی‌ها top edge restored');
 ok(s.lastIndexOf('#roleDefaultsSettings>.memberNestedFold{border-top:2.5px')>s.indexOf('#roleDefaultsSettings>.memberNestedFold{border-top:0'),dir+' restore wins over old flat rule');
}
console.log('drawer-height-uniform',n,'checks passed');

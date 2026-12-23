const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const c=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 const tail=c.slice(c.indexOf('one spacing standard for every panel'));
 ok(tail.includes('--panel-gap:12px'),'gap standard '+dir);
 ok(tail.includes('--panel-pad-y:12px'),'vertical padding standard '+dir);
 ok(tail.includes('--panel-pad-x:10px'),'side padding standard '+dir);
 ok(tail.includes('main{padding:var(--panel-gap) var(--page-pad-x)}'),'page spacing '+dir);
 ok(tail.includes('padding:var(--panel-pad-y) var(--panel-pad-x);margin:0 0 var(--panel-gap);margin-inline-start:0'),'all panels same padding/gap/no indent '+dir);
 ok(tail.includes('.card.foldWrapCard,.hero.foldWrapCard,details .card,.card>.memberNestedFold{padding:0;margin:0}'),'flattened wrappers add no spacing '+dir);
 ok(tail.includes('details[open]>summary{margin-bottom:var(--panel-gap)}'),'open panel heading spacing '+dir);
 ok(tail.includes('.clockRecords{gap:var(--panel-gap);margin-top:var(--panel-gap)}'),'record spacing '+dir);
}
console.log('panel-spacing',n,'checks passed');

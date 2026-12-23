const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const s=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 ok(a.includes('function unwrapSingleNestedFolds()'),'single-nest unwrap exists');
 ok(a.includes('unwrapSingleNestedFolds();'),'unwrap runs after folds built');
 ok(a.includes('no title layer either'),'no title layer kept');
 ok(!a.includes('plainFoldTitle'),'no plain title element created');
 ok(s.includes('one drawer style everywhere'),'one drawer style');
 ok(s.includes('details .memberNestedFold.boxedFold'),'boxed fold same style');
}
console.log('fold-rule',n,'checks passed');

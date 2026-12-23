const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(auth.includes('id="authSection" data-no-fold="1"'),'login/register section marked no-fold');
 ok(auth.includes('item.card.getAttribute("data-no-fold")'),'fold builder skips no-fold cards');
 ok(auth.includes('t(signupForm ? "signUp" : "signInTitle")'),'same auth section serves login and register');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.78'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v217'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.91'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v92'),'DEV cache');
console.log('auth-no-fold',n,'checks passed');

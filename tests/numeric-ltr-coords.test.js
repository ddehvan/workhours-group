const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 assert(css.includes('input[type="number"],input[inputmode="decimal"],input[inputmode="numeric"]'),'numeric LTR css');
 assert(css.includes('direction:ltr!important;text-align:left!important'),'always LTR even FA/AR');
 // every numeric input tag in source carries dir=ltr
 const tags=auth.match(/<input[^>]*>/g)||[];
 for(const tag of tags){
   if(/type="number"|inputmode="(decimal|numeric)"/.test(tag))
     assert(tag.includes('dir="ltr"'),'numeric input dir ltr: '+tag.slice(0,80));
 }
 assert(auth.includes('id="branchLat" name="latitude" autocomplete="off" type="text" inputmode="text" dir="ltr"'),'lat minus keyboard');
 assert(auth.includes('id="branchLng" name="longitude" autocomplete="off" type="text" inputmode="text" dir="ltr"'),'lng minus keyboard');
 assert(auth.includes('data-sign-toggle="branchLat"')&&auth.includes('data-sign-toggle="branchLng"'),'+/- buttons');
 assert(auth.includes('v.charAt(0)==="-"?v.slice(1):"-"+v'),'sign toggle logic');
}
assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.78'));
assert(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.91'));
console.log('numeric-ltr-coords ok');

const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const [dir,ver,cache] of [[root,'4.49','workhours-group-v283'],[dev,'DEV 2.61','workhours-group-dev-v155']]){
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 for(const x of ['clock-card buttons stay tidy','grid-template-columns:repeat(2,minmax(0,1fr))',
  '.clockPunch{display:flex;flex-direction:column;min-width:0',
  '.clockPunch .clockMapLink,.clockPunch .clockPunchDelete',
  'min-height:64px','font-size:clamp(11.5px,3.4vw,14px)',
  '@media(max-width:360px)','min-height:60px','.clockEditMaps{grid-template-columns:repeat(2,minmax(0,1fr))'])
  ok(css.includes(x),dir+' css '+x);
 ok(auth.includes('><span>📍 '),dir+' map pin and label wrap as one text');
 ok(fs.readFileSync(path.join(dir,'index.html'),'utf8').includes(ver),dir+' version '+ver);
 ok(fs.readFileSync(path.join(dir,'sw.js'),'utf8').includes(cache),dir+' cache '+cache);
}
console.log('clock-card-responsive',n,'checks passed');

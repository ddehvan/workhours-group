const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 ok(auth.includes('function reportHeading(tag,title,name)'),'heading helper');
 ok(auth.includes('<bdi class="reportHeadingName">'),'name bidi-isolated, never orphan-wraps');
 ok(css.includes('.reportHeading{display:flex;flex-direction:column'),'name on own line under title');
 ok((auth.match(/reportHeading\("h[23]"/g)||[]).length>=6,'all selected-name headings use helper');
 ok(!auth.includes('" · "+reportPersonName(o)'),'no inline title-name concatenation');
 ok(auth.includes('clockRecordTimes')&&auth.includes('clockRecordMeta')&&auth.includes('clockRecordFoot'),'record rows separated');
 ok(auth.includes('manualRecordedBy')&&auth.includes('clockPhotoCellHtml(r)'),'recorder and photo kept');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.57'),'normal version');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.70'),'DEV version');
console.log('report-layout',n,'checks passed');

const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const auth=fs.readFileSync(path.join(root,'auth.js'),'utf8');
const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');
let n=0;function ok(c,m){n++;if(!c)throw new Error(m)}
ok(auth.includes('data-clock-photo'),'photo button');
ok(auth.includes('function openClockPhotoViewer'),'viewer');
ok(auth.includes('clockPhotoViewerClose'),'close button');
ok(auth.includes('e.key==="Escape"'),'escape closes');
ok(auth.includes('btn.oncontextmenu'),'thumbnail long press blocked');
ok(auth.includes('wrap.addEventListener("contextmenu"'),'viewer long press blocked');
ok(auth.includes('draggable="false"'),'not draggable');
ok(css.includes('.clockPhotoViewer{position:fixed;inset:0'),'full screen');
ok(css.includes('object-fit:contain'),'whole photo visible');
ok(css.includes('-webkit-touch-callout:none'),'no callout');
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('4.41'),'version');
console.log('clock-photo-viewer',n,'ok');

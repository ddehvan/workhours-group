const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const auth=fs.readFileSync(path.join(root,'auth.js'),'utf8');
const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');
let n=0;function ok(c,m){n++;if(!c)throw new Error(m)}
ok(auth.includes('data-clock-photo'),'photo button');
ok(auth.includes('function openClockPhotoViewer'),'viewer');
ok(auth.includes('clockPhotoViewerClose'),'close button');
ok(auth.includes('e.key==="Escape"'),'escape closes');
ok(auth.includes('btn.oncontextmenu=function(){btn._clockPhotoLongPressAt=Date.now();};'),'thumbnail native long press allowed');
ok(auth.includes('wrap.addEventListener("contextmenu",function(){longPressAt=Date.now();});'),'viewer native long press allowed');
ok((auth.match(/draggable="false"/g)||[]).length===1,'only preview not draggable');
ok(css.includes('.clockPhotoViewer{position:fixed;inset:0'),'full screen');
ok(css.includes('object-fit:contain'),'whole photo visible');
ok(css.includes('.clockPunchPhotoBtn img,.clockPhotoViewer img{-webkit-touch-callout:default'),'native callout');
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('4.42'),'version');
console.log('clock-photo-viewer',n,'ok');

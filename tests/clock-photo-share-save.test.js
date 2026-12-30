const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 const m=a.match(/var PHOTO_SHARE_STR=(\{.*?\});\n  function t\(k\)/s);
 ok(m,'photo share strings');
 const strings=JSON.parse(m[1]);
 ok(Object.keys(strings).length===14,'14 languages');
 for(const [lang,s] of Object.entries(strings))
  for(const k of ['sharePhoto','savePhoto','photoShareFailed','photoSaveFailed','photoSaved','photoSaveHint'])
   ok(s[k]&&s[k].length>1,lang+' '+k);
 ok(a.includes('clockPunchHtml(t("clockIn")')&&a.includes('kind:"in"'),'entrance meta');
 ok(a.includes('clockPunchHtml(t("clockOut")')&&a.includes('kind:"out"'),'exit meta');
 ok(a.includes('clockPhotoActionsHtml(path,Object.assign({},meta||{},{label:photoLabel}))'),'card actions');
 ok(a.includes('clockPhotoViewerActions'),'fullscreen actions');
 ok(a.includes('navigator.share({files:[file],title:meta.label})'),'share actual file');
 ok(a.includes('window.showSaveFilePicker'),'Windows save picker');
 ok(a.includes('a.download=name'),'download fallback');
 ok(a.includes('WGSupa.clockPhotoUrl(path)'),'signed URL refresh');
 ok(a.includes('e.name==="AbortError"'),'cancel silent');
 ok(a.includes('clockPhotoActionBusy'),'duplicate tap guard + wallet busy');
 ok(css.includes('.clockPhotoActions{display:grid;grid-template-columns:minmax(0,1fr)'),'actions stacked full width');
 ok(!css.includes('.clockPhotoActions{display:grid;grid-auto-flow:column'),'actions not side by side');
 ok(css.includes('.clockPhotoActionBtn{box-sizing:border-box')&&css.includes('width:100%')&&css.includes('white-space:nowrap'),'one-line full-width buttons');
 ok(css.includes('color:var(--th-dark,#064e5a)')&&css.includes('border:2px solid var(--th-accent2'),'readable dark label/icon in themes');
 ok(css.includes('.clockPhotoViewerActions .clockPhotoActionBtn{min-height:54px'),'fullscreen stacked buttons');
 ok(css.includes('@media(max-width:360px){.clockPhotoActionBtn'),'small phone layout');
 // Capability matrix from the real functions.
 const start=a.indexOf('function clockPhotoIsIOS()');
 const end=a.indexOf('function clockPhotoFileName');
 const code=a.slice(start,end);
 function actions(ua,platform,touch,share){
  const ctx={window:{navigator:{userAgent:ua,platform:platform,maxTouchPoints:touch}},
   navigator:{userAgent:ua,platform:platform,maxTouchPoints:touch,
    share:share?function(){}:undefined,
    canShare:share?function(x){return !!(x&&x.files&&x.files.length)}:undefined},
   File:class{constructor(parts,name,opts){this.name=name;this.type=opts&&opts.type}}};
  vm.createContext(ctx);vm.runInContext(code+';this.result=clockPhotoActions()',ctx);
  return ctx.result.join(',');
 }
 ok(actions('iPhone Safari','iPhone',5,true)==='share','iOS share only');
 ok(actions('iPad','MacIntel',5,true)==='share','iPadOS share only');
 ok(actions('Android Chrome','Linux armv8l',5,true)==='share,save','Android both');
 ok(actions('Windows NT Chrome','Win32',0,true)==='share,save','Windows both');
 ok(actions('Windows NT Firefox','Win32',0,false)==='save','no share save only');
 ok(actions('iPhone Safari','iPhone',5,false)==='save','iOS no share save fallback');
 const fstart=a.indexOf('function clockPhotoFileName');
 const fend=a.indexOf('function clockPhotoFetchBlob');
 const ctx={};vm.createContext(ctx);
 vm.runInContext(a.slice(fstart,fend)+
  ';this.name=clockPhotoFileName({person:"Elina Abbasi Param",date:"2026-12-26",time:"14:44",kind:"in"},{type:"image/jpeg"},"x/y.jpg")',ctx);
 ok(ctx.name==='Elina-Abbasi-Param-2026-12-26-14-44-clock-in.jpg','meaningful filename '+ctx.name);
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 5.50'),'normal version');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v384'),'normal cache');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 3.58'),'DEV version');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v252'),'DEV cache');
console.log('clock-photo-share-save',n,'checks passed');

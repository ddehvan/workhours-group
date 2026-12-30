const fs=require('fs'),path=require('path');
// Works from either source tree: main tests dir or DEV tests dir.
const here=path.join(__dirname,'..');
const isDev=here.endsWith('workhours-group-dev');
const main=isDev?path.join(here,'..','workhours-group'):here;
const dev=isDev?here:path.join(here,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [main,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 const idx=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 const sw=fs.readFileSync(path.join(dir,'sw.js'),'utf8');
 const devDir=dir===dev;
 ok(idx.includes(devDir?'DEV 3.69':'Version 5.61'),dir+' version');
 ok(sw.includes(devDir?'workhours-group-dev-v263':'workhours-group-v395'),dir+' cache');
 // RTL detection matches app dir setting (fa/ar are RTL)
 ok(auth.includes('var navRtl=(lang()==="fa"||lang()==="ar");'),dir+' navRtl');
 // Prev (-1): RTL points right (›), LTR points left (‹); dir=ltr stops bidi mirroring flipping it back
 ok(auth.includes('data-clock-nav="-1"'),dir+' prev button');
 ok(/data-clock-nav="-1"[^]*?<span aria-hidden="true" dir="ltr">'\+?\(navRtl\?"›":"‹"\)/.test(auth),dir+' prev arrow RTL right / LTR left');
 // Next (1): RTL points left (‹), LTR points right (›)
 ok(/data-clock-nav="1"[^]*?<span aria-hidden="true" dir="ltr">'\+?\(navRtl\?"‹":"›"\)/.test(auth),dir+' next arrow RTL left / LTR right');
 // No CSS scaleX double-flip on the nav arrows
 ok(!/clockNavBtn span\{[^}]*scaleX/.test(css),dir+' no scaleX double flip');
 // Actions and aria-labels unchanged
 ok(auth.includes('aria-label="\'+esc(t("clockPrev"))'),dir+' prev aria');
 ok(auth.includes('aria-label="\'+esc(t("clockNext"))'),dir+' next aria');
 ok(auth.includes('clockOffset+=Number(btn.getAttribute("data-clock-nav"))'),dir+' nav action unchanged');
 // Only one period-nav arrow pair in the app
 ok((auth.match(/data-clock-nav=/g)||[]).length===2,dir+' single nav pair');
}
console.log('period-nav-arrows-rtl',n,'checks passed');

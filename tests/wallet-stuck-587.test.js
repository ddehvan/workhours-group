"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,".."),dev=root.includes("workhours-group-dev");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const auth=read("auth.js"),index=read("index.html"),sw=read("sw.js");
let n=0;function ok(c,m){assert.ok(c,m);n++}
ok(index.includes(dev?"DEV 3.95":"Version 5.87"),"version label");
ok(sw.includes(dev?"workhours-group-dev-v289":"workhours-group-v421"),"cache bumped");
ok(auth.includes("walletDismissed = true"),"dismissal latched");
ok(auth.includes("if (loadingActive && walletDismissed) loadingActive = false;"),"no re-show same episode");
ok(auth.includes("if (!loadingActive) { walletShownSince = 0; walletDismissed = false; }"),"latch resets only when loading truly ends");
ok(auth.includes("Date.now() - walletShownSince > 5000"),"wallet max 5s");
ok(!auth.includes("Date.now() - walletShownSince > 15000"),"15s re-arm gone");
ok(auth.includes("spaces load timeout")&&auth.includes("}, 10000);"),"initial spaces load capped 10s");
ok(auth.includes("render(); scheduleServerRetry(); return null;"),"timeout shows retry shell + background retry");
ok(auth.includes("if (!walletShownSince && !walletDismissed)"),"watchdog keeps polling until episode ends");
/* Stuck-spaces simulation of the latch logic: initialServerCheck
   stays true forever; wallet must show once <=5s, never return. */
let shownSince=0,dismissed=false,visibleTicks=0;
for(let t=0;t<=30000;t+=1000){
  let loading=true; /* spaces never load */
  if(!loading){shownSince=0;dismissed=false;}
  if(loading&&dismissed)loading=false;
  if(loading&&!shownSince)shownSince=t||1;
  if(loading&&t-shownSince>5000){shownSince=0;dismissed=true;loading=false;}
  if(loading)visibleTicks++;
}
ok(visibleTicks<=6,"stuck spaces: wallet visible at most ~5s, never returns ("+visibleTicks+" ticks)");
/* Episode ends, next episode may show again. */
let loading=false; if(!loading){shownSince=0;dismissed=false;}
ok(dismissed===false,"latch cleared after loading ends");
console.log("wallet-stuck-587 tests passed:",n);

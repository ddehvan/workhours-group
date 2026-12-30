const fs=require('fs'),assert=require('assert');
for(const [root,ver] of [['/home/hatch/workspace/workhours-group','5.73'],['/home/hatch/workspace/workhours-group-dev','3.81']]){
 const a=fs.readFileSync(root+'/auth.js','utf8'),s=fs.readFileSync(root+'/styles.css','utf8'),i=fs.readFileSync(root+'/index.html','utf8');
 // tab preserved each tab: saved pref read, entry only if none
 assert(a.includes('localStorage.getItem(prefKey("org-tab"))'),root+' tab pref read');
 assert(a.includes('if(savedTab){ orgTab=savedTab; entryTabPending=false; }'));
 for(const tab of ['clock','report','invites','orgs','definitions','settings','user'])
   assert(a.includes('"'+tab+'"'),tab);
 assert(a.includes('if(spaces&&!tabs.some'),'no mutate before load');
 assert(a.includes('snapshotUpdateState();\n  });')||a.includes('manual refresh restores'),'pagehide snapshot');
 // wallet overlay only
 assert(!s.includes('visibility:hidden!important'),'no blank hiding');
 assert(s.includes('.globalWalletLoading{position:fixed;inset:0;height:100dvh;z-index:9999;display:flex;align-items:center;justify-content:center;pointer-events:none;background:transparent}'));
 assert(!i.includes('walletLoadingExclusive'),'body not exclusive');
 assert(a.includes('el.classList.toggle("walletOverlay", loadingActive)'));
 // no overlap: no smooth scroll, single scrollToEditBox go
 assert(!a.includes('behavior:"smooth"'),'no smooth');
 assert(!a.includes('setTimeout(go,140)'),'no double scroll');
 assert(a.includes('requestAnimationFrame(function(){requestAnimationFrame(go);})'));
 assert.strictEqual(JSON.parse(fs.readFileSync(root+'/version.json')).version,ver);
 assert(i.includes(ver));
 console.log(root,'ok');
}

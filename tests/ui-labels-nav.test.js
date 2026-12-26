const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
const langs=['en','fr','tr','fa','az','es','ru','ar','pa','hi','zh','it','tl','uk'];
const titles=['Developer Mode','Mode développeur','Geliştirici modu','حالت برنامه‌نویس','Tərtibatçı rejimi','Modo desarrollador','Режим разработчика','وضع المطور','ਡਿਵੈਲਪਰ ਮੋਡ','डेवलपर मोड','开发者模式','Modalità sviluppatore','Developer Mode','Режим розробника'];
for(const dir of [...new Set([root,dev])]){ const isDev=dir.endsWith('workhours-group-dev');
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 const got=[...a.matchAll(/"developerTitle":"([^"]*)"/g)].map(m=>m[1]);
 ok(JSON.stringify(got)===JSON.stringify(titles),dir+' Developer Mode title in all 14 languages: '+got.join(' | '));
 for(const key of ['developerNote','openDeveloper','exitDeveloperTitle'])
  ok((a.match(new RegExp('"'+key+'":','g'))||[]).length===14,dir+' '+key+' in 14 languages');
 ok(!/programmer mode|mode programmeur|programcı modu|proqramçı rejimi|modo programador|программиста|وضع المبرمج|ਪ੍ਰੋਗਰਾਮਰ ਮੋਡ|प्रोग्रामर मोड|程序员模式|modalità programmatore|програміста/i.test(a),dir+' no Programmer-mode wording left');
 ok(!/"developer(?:Title|Note)":"[^"]*دولوپر/.test(a)&&!/"openDeveloper":"[^"]*دولوپر/.test(a),dir+' no دولوپر label');
 const nav=a.slice(a.indexOf('var NAV_LABEL_STR'),a.indexOf('function bottomTabs()'));
 for(const lang of langs) ok(new RegExp('\\b'+lang+':\\{clock:').test(nav),dir+' short nav labels '+lang);
 for(const id of ['clock','report','invites','orgs','definitions','settings','user'])
  ok((nav.match(new RegExp(id+':"','g'))||[]).length===14,dir+' nav '+id+' in 14 languages');
 const labels=[...nav.matchAll(/:"([^"]*)"/g)].map(m=>m[1]);
 ok(labels.every(x=>[...x].length<=10),dir+' every short nav label <=10 chars: '+labels.filter(x=>[...x].length>10));
 ok(a.includes('data-count=')&&a.includes('tabs.length'),dir+' nav exposes tab count');
 ok(a.includes('esc(navLabel(tab[0],tab[1]))'),dir+' nav renders short label');
 ok(a.includes('aria-label=')&&a.includes('esc(tab[1])'),dir+' full label kept for accessibility');
 ok(css.includes('.orgTabs button span{white-space:nowrap'),dir+' nav label one line');
 ok(css.includes('.orgTabs[data-count="6"] button{font-size:clamp(8.2px,2.5vw,10.5px)'),dir+' six-tab responsive font');
 ok(css.includes('.orgTabs[data-count="5"] button{font-size:clamp(9.5px,3vw,12px)'),dir+' five-tab responsive font');
 // Width model: 6 tabs, 8px nav padding; bold label avg <=0.58em/char.
 for(const w of [320,360,390,430]){
  const cell=(w-8)/6, font=Math.min(10.5,Math.max(8.2,w*0.025));
  const widest=Math.max(...labels.map(x=>[...x].length))*font*0.58;
  ok(widest<=cell,dir+' widest label fits '+w+'px ('+widest.toFixed(1)+'<='+cell.toFixed(1)+')');
 }
 ok(fs.readFileSync(path.join(dir,'index.html'),'utf8').includes(isDev?'DEV 3.44':'Version 5.34'),dir+' version label');
 ok(fs.readFileSync(path.join(dir,'sw.js'),'utf8').includes(isDev?'workhours-group-dev-v238':'workhours-group-v368'),dir+' cache');
}
console.log('ui-labels-nav',n,'checks passed');

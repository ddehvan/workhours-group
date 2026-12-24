const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const [dir,isDev] of [[root,false],[dev,true]]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const i=a.indexOf('if(orgTab==="settings"){');
 const seg=a.slice(i,a.indexOf('return appearanceHtml()+developerCardHtml();',i)+50);
 ok(seg.includes('return appearanceHtml()+developerCardHtml();'),dir+' settings shows theme and developer card to every signed-in user');
 ok(!/isProgramManager\(\)|spaces\.owner|canClock\(\)|myRole/.test(seg),dir+' developer card is not role-gated (program manager and ordinary users see it)');
 ok(a.includes('function developerCardHtml()'),dir+' developer card function');
 ok(a.includes('id="developerCard"'),dir+' developer card id');
 ok(a.includes('t("developerNote")'),dir+' developer note');
 ok((a.match(/"exitDeveloperTitle":/g)||[]).length===14&&(a.match(/"returnMainApp":/g)||[]).length===14,dir+' exit-programmer title/return button in all 14 languages');
 ok(a.includes('"exitDeveloperTitle":"خروج از حالت برنامه‌نویس","returnMainApp":"بازگشت به برنامه اصلی"'),dir+' Persian exit-programmer title/return button');
 ok((a.match(/"developerTitle":/g)||[]).length===14&&(a.match(/"openDeveloper":/g)||[]).length===14,dir+' programmer-mode title/button in all 14 languages');
 ok(a.includes('"developerTitle":"حالت برنامه‌نویس"')&&a.includes('"openDeveloper":"باز کردن حالت برنامه‌نویس"'),dir+' Persian programmer-mode title/button');
 ok(!/"developer(?:Title|Note)":"[^"]*دولوپر/.test(a)&&!/"openDeveloper":"[^"]*دولوپر/.test(a),dir+' Persian card does not say developer');
 if(isDev){
  ok(a.includes('href="https://ddehvan.github.io/workhours-group/"'),dir+' DEV card returns to normal Payroll');
  ok(a.includes('t("exitDeveloperTitle")'),dir+' DEV exit-programmer title');
  ok(a.includes('t("returnMainApp")'),dir+' DEV return-to-main-app button');
  ok(!a.includes('>Payroll</a>'),dir+' DEV return label is not bare Payroll');
 }else{
  ok(a.includes('href="https://ddehvan.github.io/workhours-group-dev/"'),dir+' normal card opens developer build');
  ok(a.includes('t("developerTitle")'),dir+' normal developer title');
  ok(a.includes('t("openDeveloper")'),dir+' open developer label');
 }
 const ai=a.indexOf('function appearanceHtml()');
 const aseg=a.slice(ai,ai+900);
 ok(aseg.includes('themeStr("note")')&&!aseg.includes('developerNote'),dir+' theme fold shows theme note, not developer note');
 const tabs=a.slice(a.indexOf('function bottomTabs()'),a.indexOf('function bottomTabs()')+700);
 ok(tabs.includes('tabs.push(settings,["user",t("userTab")])'),dir+' settings tab pushed for all users');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('4.50'),'normal version 4.50');
ok(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('workhours-group-v284'),'normal cache v284');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 2.62'),'DEV version 2.60');
ok(fs.readFileSync(path.join(dev,'sw.js'),'utf8').includes('workhours-group-dev-v156'),'DEV cache v156');
console.log('developer-button-all-users',n,'checks passed');

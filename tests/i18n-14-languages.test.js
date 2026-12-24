const fs=require('fs'),path=require('path');
const roots=[path.join(__dirname,'..'),path.join(__dirname,'..','..','workhours-group-dev')];
const langs=["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"];
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
function extract(s,name){let i=s.search(new RegExp('var '+name+'\\s*=\\s*\\{'));if(i<0)return null;i=s.indexOf('{',i);let d=0,q=null,e=false;for(let j=i;j<s.length;j++){const c=s[j];if(q){if(e)e=false;else if(c==='\\')e=true;else if(c===q)q=null;continue}if(c==='"'||c==="'"||c==='`'){q=c;continue}if(c==='{')d++;if(c==='}'&&--d===0)return eval('('+s.slice(i,j+1)+')')}return null}
for(const root of roots){
 const auth=fs.readFileSync(path.join(root,'auth.js'),'utf8');
 const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
 const restore=fs.readFileSync(path.join(root,'restore-backup.js'),'utf8');
 const names=['STR','UI14_STR',...[...auth.matchAll(/var ([A-Z][A-Z0-9_]*_STR)\s*=/g)].map(m=>m[1])];
 const cov={};langs.forEach(l=>cov[l]=new Set());
 for(const name of new Set(names)){const o=extract(auth,name);if(!o)continue;for(const l of langs)if(o[l])Object.keys(o[l]).forEach(k=>cov[l].add(k))}
 const ro=extract(restore,'STR');for(const l of langs)if(ro[l])Object.keys(ro[l]).forEach(k=>cov[l].add(k));
 const en={};for(const name of new Set(names)){const o=extract(auth,name);if(o&&o.en)Object.assign(en,o.en)}
 const quoted=new Set([...auth.matchAll(/"([A-Za-z][A-Za-z0-9_]+)"/g)].map(m=>m[1]));
 const used=Object.keys(en).filter(k=>quoted.has(k));
 for(const l of langs){const miss=used.filter(k=>!cov[l].has(k));ok(miss.length===0,root+' '+l+' missing '+miss.join(','))}
 const ui=extract(auth,'UI14_STR');
 ok(ui.ar.welcome.includes('مرحباً')||ui.ar.welcome.length>3,'Arabic welcome');
 ok(cov.ar.has('signInTitle')&&ui.ar.email&&cov.ar.has('password'),'Arabic login labels');
 const theme=extract(auth,'THEME_STR');
 for(const l of langs)ok(theme[l]&&theme[l].title&&theme[l].saved,'theme '+l);
 const header=extract(app,'WG_HEADER');
 for(const l of langs)ok(header[l]&&header[l].title&&header[l].search&&header[l].install,'header '+l);
}
console.log('i18n-14-languages',n,'checks passed');

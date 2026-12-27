const fs=require('fs'),path=require('path'),vm=require('vm');
const dir=path.join(__dirname,'..');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
// Guard is the first thing in <head>, before charset/title/manifest/styles.
const head=html.indexOf('<head>');
const guardAt=html.indexOf('Force HTTPS on a real host');
ok(guardAt>head&&guardAt<head+80,'guard at very start of head');
ok(guardAt<html.indexOf('<meta charset'),'guard before charset');
ok(guardAt<html.indexOf('rel="manifest"'),'guard before manifest');
const m=html.match(/<script>\n\/\* Force HTTPS[\s\S]*?<\/script>/);
ok(m,'guard script found');
const code=m[0].replace(/^<script>\n/,'').replace(/<\/script>$/,'');
function run(protocol,hostname,host,pathname,search,hash){
  let replaced=null;
  const loc={protocol,hostname,host,pathname,search:search||'',hash:hash||'',
    replace(u){replaced=u}};
  const ctx={window:{location:loc}};
  vm.createContext(ctx);vm.runInContext(code,ctx);
  return replaced;
}
ok(run('http:','example.com','example.com','/payroll/','?a=1','#top')==='https://example.com/payroll/?a=1#top','http redirects preserving path/query/hash');
ok(run('http:','www.example.com','www.example.com:8080','/','')==='https://www.example.com:8080/','host/port preserved');
ok(run('https:','example.com','example.com','/')===null,'https untouched, no loop');
ok(run('file:','','','/index.html')===null,'file untouched');
for(const h of ['localhost','127.0.0.1','::1','[::1]','my-pc.local','LOCALHOST'])
  ok(run('http:',h,h,'/')===null,'local dev host stays http: '+h);
ok(run('http:','notlocal','notlocal','/')==='https://notlocal/','non-local host redirects');
ok(run('http:','example.local.evil.com','example.local.evil.com','/')==='https://example.local.evil.com/','.local only as suffix');
// Ready server files travel with the repo (inert on GitHub Pages).
const ht=fs.readFileSync(path.join(dir,'.htaccess'),'utf8');
ok(ht.includes('RewriteCond %{HTTPS} !=on')&&ht.includes('R=301'),'apache 301');
ok(ht.includes('Strict-Transport-Security "max-age=31536000"'),'apache conservative HSTS');
ok(!/includeSubDomains|preload/i.test(ht.replace(/#[^\n]*/g,'')),'no includeSubDomains/preload in htaccess rules');
const wc=fs.readFileSync(path.join(dir,'web.config'),'utf8');
ok(wc.includes('{HTTPS}')&&wc.includes('redirectType="Permanent"'),'iis permanent redirect');
ok(wc.includes('Strict-Transport-Security')&&wc.includes('max-age=31536000'),'iis HSTS');
const dep=fs.readFileSync(path.join(dir,'DEPLOY-HTTPS.md'),'utf8');
ok(dep.includes('return 301 https://$host$request_uri;'),'nginx snippet');
ok(/Let\'s Encrypt/.test(dep)&&dep.includes('certbot renew'),'lets encrypt auto-renewal note');
ok(dep.includes('valid SSL certificate'),'certificate still required note');
console.log('https-force',n,'checks passed');

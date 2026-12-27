const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'..');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
const client=fs.readFileSync(path.join(dir,'supabase-client.js'),'utf8');
const policy=fs.readFileSync(path.join(dir,'password-policy.js'),'utf8');
// Code injection: no eval / Function constructor / document.write anywhere in app code.
for(const f of ['auth.js','app.js','supabase-client.js','password-policy.js']){
  const s=fs.readFileSync(path.join(dir,f),'utf8');
  ok(!/\beval\s*\(/.test(s),f+' no eval');
  ok(!/new Function/.test(s),f+' no new Function');
  ok(!/document\.write/.test(s),f+' no document.write');
  ok(!/javascript:/i.test(s),f+' no javascript: URLs');
}
// XSS: esc() escapes & < > " and user text goes through esc()/textContent.
ok(auth.includes('function esc(s)')&&auth.includes('&quot;'),'esc present');
ok((auth.match(/esc\(/g)||[]).length>200,'esc used throughout rendering');
ok(auth.includes('.textContent='),'textContent used for message text');
// SQL/filter injection: every PostgREST filter value concatenated into a
// URL is encodeURIComponent-wrapped, so a value cannot break out of its
// filter (e.g. with & or ,) and alter the query. Bodies go as JSON and
// RPC arguments as named JSON parameters, never string-built SQL.
const raw=[...client.matchAll(/(?:eq|gte|lte|neq|gt|lt)\." \+ ([A-Za-z_$][\w$.]*)/g)]
  .map(m=>m[1]).filter(v=>!v.startsWith('encodeURIComponent'));
ok(raw.length===0,'unencoded filter values: '+raw.join(','));
ok(client.includes('/rest/v1/rpc/'),'rpc via named JSON params');
// Passwords: only Supabase Auth endpoints, never app tables/storage/logs.
ok(client.includes('"/auth/v1/token?grant_type=password"'),'sign-in via Supabase Auth');
ok(client.includes('"/auth/v1/signup"'),'sign-up via Supabase Auth');
ok(client.includes('"/auth/v1/recover"'),'recovery via Supabase Auth');
ok(client.includes('req("PUT", "/auth/v1/user", { password:'),'password update via Supabase Auth');
for(const s of [auth,client]){
  ok(!/(localStorage|sessionStorage)[^\n]{0,80}pass/i.test(s),'password never in web storage');
  ok(!/console\.(log|warn|error)\([^)]*pass/i.test(s),'password never logged');
}
// Strong-password rule intact: 8+ lower upper digit special.
ok(policy.includes('pw.length >= 8')&&policy.includes('[a-z]')&&
   policy.includes('[A-Z]')&&policy.includes('[0-9]')&&
   policy.includes('[^A-Za-z0-9]'),'strong password policy intact');
console.log('security-audit',n,'checks passed');

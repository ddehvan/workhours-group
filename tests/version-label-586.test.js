const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");
const app=fs.readFileSync(path.join(root,"app.js"),"utf8");
let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
const vm=(app.match(/WG_APP_VERSION\s*=\s*"([0-9]+\.[0-9]+)"/)||[])[1];
ok(vm,"WG_APP_VERSION present");
const vj=JSON.parse(fs.readFileSync(path.join(root,"version.json"),"utf8")).version;
ok(vm===vj,"WG_APP_VERSION === version.json ("+vm+")");
const labels=[...app.matchAll(/"version":\s*"([^"]+)"/g)].map(m=>m[1]);
ok(labels.length===14,"14 language labels, got "+labels.length);
labels.forEach(l=>{
  ok(l.includes("{version}"),"label derives from WG_APP_VERSION: "+l);
  ok(!/[0-9]+\.[0-9]+/.test(l),"no hardcoded version in label: "+l);
  const rendered=l.replace("{version}",vm);
  ok(rendered.includes(vm),"renders "+vm+": "+rendered);
});
ok(app.includes('h.version.replace("{version}", WG_APP_VERSION)'),"render derives label from WG_APP_VERSION");
ok(!app.includes("5.77")&&!app.includes("3.85"),"no stale label version");
console.log("version-label-586",n,"passed",vm);

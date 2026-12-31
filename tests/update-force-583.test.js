const fs=require("fs"),path=require("path");const root=path.join(__dirname,"..");
const sw=fs.readFileSync(path.join(root,"sw.js"),"utf8");
const idx=fs.readFileSync(path.join(root,"index.html"),"utf8");
const auth=fs.readFileSync(path.join(root,"auth.js"),"utf8");
let n=0;function ok(c,m){if(!c)throw new Error(m);n++;}
ok(sw.includes("c.navigate"),"SW navigates clients itself");
ok(sw.includes("wg-updated=5.85"),"navigate guard version");
ok(sw.includes("skipWaiting"),"skipWaiting");
ok(sw.includes("clients.claim"),"claim");
ok(sw.includes("wg-v=5.85"),"precache bust");
ok(idx.includes("auth.js?v=5.85"),"versioned auth script");
ok(idx.includes("styles.css?v=5.85"),"versioned css");
ok(auth.includes("wg-updated="),"update reload busts");
ok(JSON.parse(fs.readFileSync(path.join(root,"version.json"),"utf8")).version==="5.85","version.json");
console.log("update-force-583",n,"passed");

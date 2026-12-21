const fs=require("fs"),path=require("path"),assert=require("assert");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
// Normal build remains its own 2.x channel and is not converted to DEV.
ok(read("index.html").includes("Version 2.84"),"normal version untouched");
ok(!read("index.html").includes("DEVELOPER BUILD"),"normal has no dev banner");
ok(!read("auth.js").includes("diagnosticError"),"normal diagnostic reverted");
ok(read("auth.js").includes("developerCard")&&read("auth.js").includes('href="dev/"'),"owner settings dev entry");
// Separate DEV path/version/cache/manifest/session.
ok(read("dev/index.html").includes("DEV 1.0"),"dev version");
ok(read("dev/index.html").includes("DEVELOPER BUILD"),"dev banner");
ok(read("dev/app.js").includes('version:"DEV 1.0"'),"dev header version");
ok(read("dev/sw.js").includes("workhours-group-dev-v1"),"dev cache");
const manifest=JSON.parse(read("dev/manifest.webmanifest"));
ok(manifest.id==="/workhours-group/dev/"&&manifest.scope==="/workhours-group/dev/","dev manifest scope");
ok(manifest.name==="Payroll DEV","dev install name");
ok(read("dev/supabase-client.js").includes("wg-dev-supa-session"),"dev session key");
ok(!read("dev/supabase-client.js").includes('"wg-supa-session"'),"normal session not shared");
ok(read("dev/auth.js").includes('"wg-dev-" + name'),"dev preference keys");
// Same database, diagnostic programming errors only in DEV.
ok(read("dev/supabase-config.js")===read("supabase-config.js"),"same Supabase database");
ok(read("dev/auth.js").includes("[DEV 1.0 ERROR]"),"dev diagnostic heading");
ok(read("dev/auth.js").includes("error_code:")&&read("dev/auth.js").includes("location:"),"dev code and location");
ok(read("dev/auth.js").includes('diagnosticError(e,acceptStep)'),"accept step diagnostic");
console.log("developer-channel",n,"passed");

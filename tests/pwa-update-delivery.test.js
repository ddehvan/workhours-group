const fs=require("fs"),assert=require("assert");
for(const [dir,ver] of [["workhours-group","3.41"],["workhours-group-dev","1.54"]]){
 const idx=fs.readFileSync(process.env.HOME+"/workspace/"+dir+"/index.html","utf8");
 const sw=fs.readFileSync(process.env.HOME+"/workspace/"+dir+"/sw.js","utf8");
 assert(idx.includes(ver),dir+" version");
 assert(idx.includes('updateViaCache: "none"'),dir+" updateViaCache");
 assert(idx.includes("controllerchange"),dir+" controllerchange reload");
 assert(idx.includes("visibilitychange"),dir+" resume update check");
 assert.strictEqual((sw.match(/cache: "no-store"/g)||[]).length,2,dir+" no-store navigate+code");
 assert(sw.includes("skipWaiting")&&sw.includes("clients.claim"),dir+" immediate activation");
}
console.log("pwa-update-delivery ok");

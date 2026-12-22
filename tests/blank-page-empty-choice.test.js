const fs=require('fs'),assert=require('assert');
for(const root of ['../','../../workhours-group-dev/']){
 const s=fs.readFileSync(__dirname+'/'+root+'auth.js','utf8');
 assert(s.includes('options=Array.isArray(options)?options:[];'));
 assert(s.includes('options[0]||{value:"",label:title||"",primary:title||""}'));
}
console.log('blank page empty choice ok');

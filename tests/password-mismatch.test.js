/* ورژن 3.09: red live warning when repeated password differs */
const fs=require("fs"),assert=require("assert");
const auth=fs.readFileSync("auth.js","utf8"),css=fs.readFileSync("styles.css","utf8"),
      index=fs.readFileSync("index.html","utf8"),sw=fs.readFileSync("sw.js","utf8");
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};
ok(index.includes("Version 3.09"),"version 2.68");
ok(sw.includes("workhours-group-v148"),"cache v107");
ok(auth.includes('pwMismatch:"رمزها مطابقت ندارند."'),"FA warning text");
ok((auth.match(/pwMismatch:"/g)||[]).length===14,"warning in all 14 languages");
ok(auth.includes('pwMismatchHtml("supaPwMismatch")'),"registration warning element");
ok(auth.includes('pwMismatchHtml("pwMismatchMsg")'),"change-password warning element");
ok(auth.includes('markPwMismatch("supaPass","supaPass2","supaPwMismatch")'),"registration live check");
ok(auth.includes('markPwMismatch("pwNew","pwNew2","pwMismatchMsg")'),"change live check");
ok(auth.includes('r.value&&p.value!==r.value'),"only when repeat non-empty and differs");
ok(auth.includes('classList.toggle("pwBad",bad)'),"red class toggled live, clears on match");
ok(css.includes("input.pwBad")&&css.includes("#d93636")&&css.includes("#ffe3e3"),"red border + tint");
ok(css.includes(".pwMismatch"),"warning styled red");
/* submit stays disabled on mismatch (existing equality conditions) */
ok(auth.includes('document.getElementById("supaPass").value===p2.value'),"signup disabled on mismatch");
ok(auth.includes('nw.value===nw2.value'),"change disabled on mismatch");
console.log("password-mismatch: "+n+" checks passed");

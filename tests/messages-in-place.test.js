"use strict";
/* ورژن 2.89: Davoud liked the email-sent message under its
   invitation («چه خوب که پیغام زیرش نمایش داده شد») and said
   «همه پیغام ها باید اینجوری باشد»; messages previously showed at
   the top of the page. Every success/error/info message now sits
   in-page under its action/section, green/red, scrolled into view
   only when off-screen. No centre alert, no raw server error. */
const assert=require("assert"),fs=require("fs"),path=require("path");
const read=f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8");
const auth=read("auth.js"),css=read("styles.css");
let n=0;function ok(c,m){assert.ok(c,m);n++;}

/* No top banner: render() no longer emits the message at the top,
   and nothing scrolls to the top to show a message. */
ok(!auth.includes("scrollToTopSoon"),"no scroll-to-top message helper");
ok(!auth.includes("renderTopMessage"),"no top-message renderer");
ok(!/host\.innerHTML[\s\S]{0,600}globalMsg/.test(auth),"message not in top render HTML");
ok(auth.includes("placeMessage(freshMsg)"),"placed after bind");
ok(auth.includes('el.className="msg inlineMsg "+(msgErr?"err":"ok")'),"green/red in-place box");
ok(css.includes(".msg.ok{background:#d9f6e8;border:2px solid #17a34a}"),"green success");
ok(css.includes(".msg.err{background:#ffe3e3;border:2px solid #d93636}"),"red error");

/* Anchor: clicked action + section remembered; message goes under
   the row/action, else end of its section, else tab fallback. */
ok(auth.includes('host.addEventListener("click"'),"action capture");
ok(auth.includes("lastActionAnchor"),"action anchor kept");
ok(auth.includes("lastActionSection"),"section anchor kept");
ok(auth.includes('target.closest(".branchRow,.spaceRow,.orgItem")'),"under the row, like email-sent");
ok(auth.includes("row.parentNode.insertBefore(el,row.nextSibling)"),"inserted under row");
ok(auth.includes("anchor.parentNode.insertBefore(el,anchor.nextSibling)"),"inserted under action");
ok(auth.includes("msgFallbackSection()"),"section fallback when row is gone");
for(const id of ["inviteFormSection","myInviteesCard","organizationsCard","branchesCard","settingsCard","backupCard","userCard","authForm"])
  ok(auth.includes('"'+id+'"'),"fallback/section "+id);
ok(auth.includes('el.scrollIntoView({block:"center",behavior:"smooth"})'),"scroll into view");
ok(auth.includes("r.top<70||r.bottom>vh-90"),"scroll only when off-screen");

/* Every message assignment still bumps msgSeq (fresh-message scroll). */
const assigns=[...auth.matchAll(/(?<![\w$.])msg\s*=(?!=)/g)]
  .filter(m=>!auth.slice(Math.max(0,m.index-20),m.index).includes('var status = "", ')&&!auth.slice(m.index,m.index+9).startsWith('msg=""'));
ok(assigns.length>=70,"many message sites covered: "+assigns.length);
assigns.forEach(m=>ok(auth.slice(m.index-9,m.index)==="msgSeq++;",
  "assignment at "+m.index+" bumps msgSeq"));

/* No centre alert for messages; no raw server/DB error text. */
for(const f of ["auth.js","app.js","personal-settings.js","restore-backup.js","supabase-client.js"])
  ok(!/(^|[^.\w])alert\s*\(/.test(read(f)),"no alert() in "+f);
ok(auth.includes('return t("errAuthGeneric");'),"friendly() never returns raw");
ok(!auth.includes("return raw;"),"raw fallback removed");
ok(auth.includes("function cleanMsgText"),"technical text sanitized");
ok(/supabase\\\/\|SQL Editor\|schema cache\|duplicate key/.test(auth),"SQL/DB text mapped to generic");
const rawAssigns=[...auth.matchAll(/msg\s*=\s*e\.message/g)];
ok(rawAssigns.length===2,"only localized validation messages use e.message: "+rawAssigns.length);
ok(auth.includes("catch(e){msgSeq++;msg=e.message;msgErr=true;render();return;}"),
  "member-pay validation is localized");
ok(auth.includes("catch(e){ msgSeq++;msg=e.message; msgErr=true; render(); return; }"),
  "settings validation is localized");

/* Already in-place surfaces stay in place and match green/red. */
ok(auth.includes('id="inviteEmailStatus-'),"email status under invitation");
ok(auth.includes('id="backupStatus" role="status"'),"backup status in its card");
ok(auth.includes("backupState.status=cleanMsgText(text)"),"backup error sanitized");
ok(css.includes(".backupStatus.ok{display:block;background:#d9f6e8;border:2px solid #17a34a"),"backup green");
ok(css.includes(".backupStatus.err{display:block;background:#ffe3e3;border:2px solid #d93636"),"backup red");
ok(auth.includes('class="pwMismatch msg err"'),"password mismatch red in place");
ok(!auth.includes('role="alert"'),"no alert role boxes");

ok(read("index.html").includes("Version 2.89"),"version");
ok(read("app.js").includes('version:"ورژن 2.89"'),"FA ورژن");
ok(read("sw.js").includes("workhours-group-v128"),"cache");
console.log("messages-in-place tests passed:",n);

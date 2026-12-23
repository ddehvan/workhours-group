const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
 assert(auth.includes('class="card inviteAlertCard" id="myInvitesCard" data-no-fold="1" role="alert"'),'red non-collapsible');
 assert(auth.includes('inviteNoticeOpen=true'),'opens on load/login');
 assert(auth.includes('inviteNoticeShownFor!==uid'),'once per app open/login, in-memory only');
 assert(!auth.includes('localStorage.setItem(prefKey("invite-notice")'),'not persisted dismissal');
 assert(auth.includes('id="inviteNoticeClose"'),'close message');
 assert(auth.includes('document.getElementById("myInvite-"+inviteNoticeId)'),'close stands on invitation');
 assert(auth.includes('scrollIntoView({block:"center"'),'scroll to invitation');
 assert(auth.includes('inviteNoticeTitle:"دعوتنامه دارید"'),'fa text');
 assert.strictEqual((auth.match(/inviteNoticeTitle:/g)||[]).length,14,'14 languages');
 assert(css.includes('.inviteAlertCard{border:3px solid #d93636'),'red style');
}
assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.76'));
assert(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.89'));
console.log('invite-red-notification ok');

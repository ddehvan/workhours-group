const fs=require('fs'),assert=require('assert');
for(const f of ['supabase-client.js','../workhours-group-dev/supabase-client.js']){
 const s=fs.readFileSync(f,'utf8');
 assert(!/memberships\?[^"\n]*select=\*/.test(s),f+' memberships select=*');
 assert(!/invitations\?[^"\n]*select=\*/.test(s),f+' invitations select=*');
 assert(s.includes('MEMBERSHIP_COLS')&&s.includes('INVITATION_COLS'));
 assert(!s.split('\n').find(l=>l.includes('MEMBERSHIP_COLS =')).includes('pay_settings'));
 assert(s.includes('current_password: currentPassword'),'password current_password');
}
assert(fs.readFileSync('index.html','utf8').includes('Version 3.12'));
assert(fs.readFileSync('../workhours-group-dev/index.html','utf8').includes('DEV 1.26'));
console.log('pay-settings-select ok');

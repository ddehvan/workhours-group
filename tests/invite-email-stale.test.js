const fs=require('fs'),assert=require('assert');
const auth=fs.readFileSync(__dirname+'/../auth.js','utf8');
const dev=fs.readFileSync(__dirname+'/../../workhours-group-dev/auth.js','utf8');
const fn=fs.readFileSync(__dirname+'/../supabase/functions/send-invite-email/index.ts','utf8');
for(const s of [auth,dev]) assert(s.includes('msg=""; msgErr=false; inviteEmailState={};'),'new action clears stale messages');
assert(fn.includes('isInviter')&&fn.includes('platform_owner'),'owner/inviter permission');
assert(fn.includes('SEND_INVITE_UNHANDLED')&&fn.includes('GMAIL_REJECTED')&&fn.includes('console.error'),'structured logged errors');
assert(fn.includes('invite.expires_at &&'),'null expiry does not fail');
console.log('invite-email-stale ok');
const sql=fs.readFileSync(__dirname+'/../supabase/delete-user-draft-invitations.sql','utf8');
assert(sql.includes("set status = 'draft'")&&sql.includes('app.delete_to_draft'),'deleted user pending invitation becomes draft');
assert(!sql.includes("status = 'cancelled'"),'unaccepted invitation not cancelled on user delete');
for(const f of fs.readdirSync(__dirname+'/../supabase').filter(x=>x.endsWith('.sql'))){
 const x=fs.readFileSync(__dirname+'/../supabase/'+f,'utf8');
 if(/guard_pending_invitation|create or replace function\s+public\.(delete_my_invitee_link|delete_descendant_user)/.test(x)) assert(x.includes('app.delete_to_draft'),f+' canonical draft-on-delete');
}

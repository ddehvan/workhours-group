const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 // fold loop must stop at next section fold for H2 too, so pending
 // invitations are not swallowed inside the drafts fold
 ok(!a.includes('if(h.tagName==="H3"&&node.nodeType===1&&node.tagName==="DETAILS"'),'H2 fold stops at next fold');
 ok(a.includes('t("draftInvites")')&&a.includes('t("pendingInvites")'),'draft and pending headings');
 // people I invited live in the invites tab for anyone who can invite
 ok(a.includes('orgTab==="invites"&&canInvite()?myInviteesHtml()'),'my invitees in invites tab');
 const mr=a.slice(a.indexOf('function membersReportHtml(o)'),a.indexOf('function reportHtml(o)'));
 ok(!mr.includes('myInviteesHtml'),'my invitees not duplicated in reports');
}
console.log('invites-pending-separate',n,'checks passed');

const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const a=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const start=a.indexOf('function accessHtml(o)'),end=a.indexOf('function inviteLangOptions()',start);
 const body=a.slice(start,end);
 ok(body.includes('id="orgMembersFold"')&&!body.includes('orgMembersFold" open'),'members fold closed default');
 ok(body.indexOf('accessPersonHtml(o,"combo")')<body.indexOf('memberAccessFold'),'combo at top');
 for(const id of ['memberAccessFold','memberFinancialEditFold','memberClockFold','memberSalesFold','memberUserRoleFold'])
  ok((body.match(new RegExp(id,'g'))||[]).length===1,id+' once');
 ok(body.includes('t("accessTab")')&&body.includes('t("editFinancial")')&&body.includes('t("clockTitle")'),'access/financial-edit/clock titles');
 ok(body.includes('t("reportSalesOf")')&&!body.includes('memberFinancialFold')&&body.includes('memberPaySettingsFold')&&body.includes('financialBody')&&body.includes('t("memberUserRoleSettings")'),'sales/user-role titles, pay items inside financial, pay settings boxed fold');
 ok(!body.includes('memberListFold')&&!body.includes('memberListTitle'),'member list not in definitions members');
 ok(a.includes('function membersReportHtml(o)'),'members report in reports');
 ok(a.includes('"memberListFold"')&&a.includes('t("memberListTitle")'),'member list inside reports');
 ok(!body.includes('ownPayReportHtml'),'pay/sales report not in definitions members');
 ok(a.includes('membersReportTitle:"گزارش اعضای مجموعه"'),'FA members report title');
 ok((a.match(/membersReportTitle:/g)||[]).length===14,'members report title 14 languages');
 ok(body.includes('var roleBody=selectedMemberRoleHtml(o)'),'user-role fold is selected user only');
 ok(!body.includes('roleBody=orgMembersHtml'),'no member list in user-role fold');
 ok(a.includes('function selectedMemberRoleHtml(o)')&&a.includes('memberEditFormHtml(m,true)'),'selected user role editing form');
 ok(body.includes('roleDefaultsFold')&&body.indexOf('roleDefaultsFold')>body.indexOf("'</details></section>'+"),'role defaults own fold outside members');
 ok(!body.includes('memberRoleDefaultsFold'),'role defaults not inside members');
 ok(a.includes('memberUserRoleSettings:"تنظیمات کاربر و نقش"'),'FA user-role title');
 ok((a.match(/memberUserRoleSettings:/g)||[]).length===14,'user-role title 14 languages');
 const r=a.slice(a.indexOf('function reportHtml(o)'),a.indexOf('function reportHtml(o)')+1800);
 ok(r.includes('reportPersonHtml(o)+')&&r.includes('clockTableHtml(o,true)')&&r.includes('ownPayReportHtml(o,"summary")')&&!r.includes('manualClockHtml')&&!r.includes('saleFormHtml'),'report mirrors definitions view-only, entry forms stay in definitions');
 const mr=a.slice(a.indexOf('function membersReportHtml(o)'),a.indexOf('function reportHtml(o)'));
 ok(mr.includes('memberListFold')&&!mr.includes('ownPayReportHtml'),'member list in reports, pay report direct under financial reports');
 ok(a.includes('memberFoldOpen.orgMembersFold')&&a.includes('memberFoldOpen[el.id]=!!el.open'),'members fold stays open on user change');
 ok(a.includes('orgTab==="invites"&&canInvite()?myInviteesHtml()'),'my invitees in invites tab');
 ok(body.includes('"memberManualClockFold"')&&body.includes('manualClockHtml(o,true,true)'),'manual clock own fold in members clock');
 ok(a.includes('function manualClockHtml(o,reportMode,noHeading)')&&a.includes('(noHeading?"":reportHeading'),'no duplicate manual title inside fold');
 ok(body.includes('if(editingManualClockId)memberFoldOpen.memberManualClockFold=true'),'manual fold opens when editing');
 ok(a.includes('h.closest(".memberOuterFold,.memberNestedFold")'),'no auto-fold inside member folds');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 4.21'),'normal version');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 2.33'),'DEV version');
console.log('members-fold',n,'checks passed');

const _a=fs.readFileSync(path.join(root,'auth.js'),'utf8');const _b=_a.slice(_a.indexOf('function accessHtml(o)'));ok(_b.indexOf('memberManualClockFold')<_b.indexOf('clockTableHtml(o);'),'manual before clock table in تعاریف ورود و خروج');

ok(_a.includes('manualClockHtml(o,true,true),true)'),'manual clock boxed fold');
ok(fs.readFileSync(path.join(root,'styles.css'),'utf8').includes('.memberNestedFold.boxedFold'),'boxed fold card style');

ok(!_a.includes('memberFinancialFold'),'no outer تنظیمات مالی fold in members');
ok(_a.includes('memberNestedFold("addBranchFold"'),'add branch nested fold inside branches');
ok(fs.readFileSync(path.join(root,'styles.css'),'utf8').includes('.card>.memberNestedFold{background:transparent;border:0'),'top-level access single card, no card in card');

ok(fs.readFileSync(path.join(root,'styles.css'),'utf8').includes('details .card{background:transparent;border:0'),'deep cards flattened, one light level');

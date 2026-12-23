const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const start=auth.indexOf('function accessHtml(o)'),end=auth.indexOf('function inviteLangOptions()',start);
 const body=auth.slice(start,end);
 ok(auth.includes('userDefinitionsTitle:"تعاریف کاربران"'),'Persian title');
 ok(body.includes('t("userDefinitionsTitle")'),'outer user definitions card');
 ok(body.indexOf('accessPersonHtml(o,"combo")')<body.indexOf('accessPersonHtml(o,"access")'),'user combo at top');
 ok(body.indexOf('accessPersonHtml(o,"access")')<body.indexOf('accessPersonHtml(o,"financial")'),'access then financial');
 ok(body.includes('clockTableHtml(o)')&&body.includes('manualClockHtml(o,true)'),'clock folds for selected user');
 ok(body.includes('ownPayReportHtml(o)')&&body.includes('saleFormHtml(o,true)'),'sales folds for selected user');
 ok(body.includes('payItemsManageHtml(o)'),'deductions fold for selected user');
 ok(auth.includes('reportPersonId=accessPersonSel'),'one combo governs report sections');
 ok(!auth.includes('<h3>\'+t("financialSettingsTitle")'),'no ambiguous financial settings heading');
 ok(auth.includes('id="userFinancialSettings"><h3>'),'financial edit fold');
 ok((auth.match(/accessPersonChoice/g)||[]).length>=2,'single user combo control');
 ok(auth.includes('return personal+accessHtml(o)+'),'user definitions in settings tab');
 ok(auth.includes('canManageOrg()||canSeeAccessTab()'),'settings visible for user definitions');
}
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 3.78'),'normal version');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 1.91'),'DEV version');
console.log('user-definitions',n,'checks passed');

const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const a=fs.readFileSync(path.join(root,'auth.js'),'utf8');
let n=0;function ok(c,m){n++;if(!c)throw new Error(m)}
function grab(name,next){const i=a.indexOf('function '+name);const j=a.indexOf('function '+next,i);ok(i>=0&&j>i,name);return a.slice(i,j)}
const src=grab('mapTextDirection','mapKeyboardDirection')+grab('mapKeyboardDirection','mapSearchDirectionAfterEvent')+grab('mapSearchDirectionAfterEvent','mapKeyboardLayoutDirection')+grab('keyboardDirectionFieldKey','isFixedKeyboardDirectionField')+grab('isFixedKeyboardDirectionField','isKeyboardDirectionField')+grab('isKeyboardDirectionField','bindAllKeyboardDirectionFields');
const api=eval(src+';({mapTextDirection,mapSearchDirectionAfterEvent,isFixedKeyboardDirectionField,isKeyboardDirectionField})');
function el(id,type='text',tag='input',extra={}){return Object.assign({id,name:'',type,tagName:tag.toUpperCase(),autocomplete:'',className:'',getAttribute:k=>extra[k]||'',closest:()=>null},extra)}
const free=['orgSearch','orgListSearch','newOrgName','newOrgMgrName','customRoleName','branchName','branchCustomKind','branchAddress','inviteName','memberEditFirst','memberEditLast','saleTitle','deductionTitle','additionTitle','langSearch'];
// branchName is special-bound separately, so generic classifier excludes it.
for(const id of free)ok(id==='branchName'||api.isKeyboardDirectionField(el(id,id.includes('Search')?'search':'text')),'free '+id);
ok(api.isKeyboardDirectionField(el('profileFirst')),'profile first');
ok(api.isKeyboardDirectionField(el('inviteTemplate','','textarea')),'template textarea');
ok(api.isKeyboardDirectionField(el('','search','input',{'data-choice-search':'inviteRole',className:'choiceSearch'})),'hybrid combo search');
ok(a.includes('bindKeyboardDirectionInput(branchNameInput'),'branch name special shared binder');
for(const [id,type] of [['supaEmail','email'],['supaPass','password'],['profilePhone','tel'],['saleAmount','number'],['saleCommission','number'],['branchRadius','number'],['manualClockDate','date'],['manualClockIn','time'],['branchLat','text'],['branchLng','text'],['saleInvoice','text'],['backupEmail','email']])ok(api.isFixedKeyboardDirectionField(el(id,type))&&!api.isKeyboardDirectionField(el(id,type)),'fixed '+id);
ok(api.mapTextDirection('Wood Dale','fa')==='ltr','existing Latin readable LTR');
ok(api.mapTextDirection('برره','en')==='rtl','existing Persian readable RTL');
ok(api.mapTextDirection('','fa')==='rtl'&&api.mapTextDirection('','en')==='ltr','empty follows app language');
ok(api.mapSearchDirectionAfterEvent('rtl','','deleteContentBackward')==='rtl','clear retains RTL');
ok(api.mapSearchDirectionAfterEvent('ltr','ب','insertText')==='rtl','Persian keyboard governs');
ok(api.mapSearchDirectionAfterEvent('rtl','B','insertText')==='ltr','Latin keyboard governs');
ok(api.mapSearchDirectionAfterEvent('rtl','Wood','insertFromPaste')==='rtl','paste does not break');
ok(api.mapSearchDirectionAfterEvent('ltr','برره','insertReplacementText')==='ltr','autofill does not break');
ok(a.includes('bindAllKeyboardDirectionFields(document)'),'scan on bind');
ok(a.includes('MutationObserver'),'dynamic fields scanned');
ok(a.includes('keyboardDirectionByField'),'state retained across rerender/clear');
ok(a.includes('addressEl._setKeyboardDirection("ltr")'),'map-saved English address LTR');
const dev=root.endsWith('-dev');
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes(dev?'DEV 3.43':'Version 5.33'),'version');
console.log('keyboard-direction-fields',n,'checks passed');

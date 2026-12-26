const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const a=fs.readFileSync(path.join(root,'auth.js'),'utf8');
const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
let n=0;function ok(v,m){n++;if(!v)throw new Error(m)}
function extractObj(name){let i=a.indexOf('var '+name+'=');ok(i>=0,name);i=a.indexOf('{',i);let d=0,q=null,e=false;for(let j=i;j<a.length;j++){const c=a[j];if(q){if(e)e=false;else if(c==='\\')e=true;else if(c===q)q=null;continue}if(c==='"'||c==="'"){q=c;continue}if(c==='{')d++;if(c==='}'&&--d===0)return eval('('+a.slice(i,j+1)+')')}throw new Error(name)}
const langs=['en','fr','tr','fa','az','es','ru','ar','pa','hi','zh','it','tl','uk'];
const str=extractObj('MAP_PICKER_STR');
for(const l of langs)for(const k of ['showOnMap','branchMapNoCoords','branchMapViewHint'])
  ok(typeof str[l][k]==='string'&&str[l][k].length>2,l+' '+k);
ok(str.fa.showOnMap==='نمایش روی نقشه','Persian show on map exact');
// Item 1: place labels source, own-org isolation, POI layer enabling.
const hs=a.indexOf('function mapTextDirection'),he=a.indexOf('function openBranchMapPicker');
ok(hs>=0&&he>hs,'map helpers');
const lang=()=>'en',esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
eval(a.slice(hs,he));
const places=normalizeMapPlaceLabels([
 {tags:{name:'Sport Chek'},center:{lat:43.7924,lon:-79.5495}},
 {tags:{name:'Sport Chek'},center:{lat:43.7924,lon:-79.5495}},
 {tags:{name:'Michaels'},lat:43.7918,lon:-79.5501},
 {tags:{},lat:43.79,lon:-79.55},
 {tags:{name:'Bad'},lat:'x',lon:-79.55}]);
ok(places.length===2,'Overpass places normalized and deduped');
const q=mapOverpassPlacesQuery({south:43.79,west:-79.56,north:43.80,east:-79.54});
ok(q.includes('nwr[name]["shop"]')&&q.includes('nwr[name]["amenity"]')&&q.includes('out center 90'),'Overpass named business query');
ok(a.includes('https://overpass-api.de/api/interpreter'),'open OSM places source');
ok(!a.includes('maps.googleapis.com')&&!a.includes('google.com/maps/vt')&&!a.includes('https://www.google.com/maps/search'),'no unofficial Google tiles or old clock map');
const own=mapOwnBranchLabels({id:'wood',name:'Wood Dale Furniture'},[
 {id:'1',org_id:'wood',name:'Woodbridge',lat:43.792267,lng:-79.54911},
 {id:'2',org_id:'berre',name:'Woodbridge',lat:43.790776,lng:-79.549017},
 {id:'3',org_id:'wood',name:'No coords',lat:null,lng:null}]);
ok(own.length===1&&own[0].name==='Wood Dale Furniture · Woodbridge','only current organization saved branch labelled');
const berreOwn=mapOwnBranchLabels({id:'berre',name:'Berre Furniture'},[
 {id:'2',org_id:'berre',name:'Woodbridge',lat:43.790776,lng:-79.549017}]);
ok(berreOwn[0].name==='Berre Furniture · Woodbridge','Berre appears from its own saved branch, not hardcoded');
let layout=[],ranges=[];
const fakeMap={getStyle:()=>({layers:[
 {id:'poi-label',type:'symbol','source-layer':'poi',minzoom:16,maxzoom:24},
 {id:'road-label',type:'symbol','source-layer':'transportation_name',minzoom:12},
 {id:'building',type:'fill','source-layer':'building'}]}),
 setLayoutProperty:(id,k,v)=>layout.push([id,k,v]),
 setLayerZoomRange:(id,min,max)=>ranges.push([id,min,max])};
ok(enhanceMapPoiLayers(fakeMap)===1,'only POI symbol layer enhanced');
ok(ranges[0][1]===14,'POI labels enabled from zoom 14');
ok(layout.some(x=>x[1]==='visibility'&&x[2]==='visible'),'POI layer visible');
ok(a.includes('enhanceMapPoiLayers(map)')&&a.includes('placeLabels.scheduleFetch()'),'picker enhances POI and fetches labels');
ok(a.includes('labels.scheduleFetch()'),'branch view fetches labels');
ok(css.includes('.branchMapPlaceLabel')&&css.includes('.branchMapPlaceLabel.own'),'place and own labels styled');
// Item 2: branch name keyboard direction in add/edit.
ok(a.includes('id="branchName"')&&a.includes('dir="\'+branchNameKeyboardDirection'),'branch name initial direction rendered');
ok(a.includes('branchNameKeyboardKey!==branchNameKey'),'add/edit direction state separated');
ok(a.includes('bindKeyboardDirectionInput(branchNameInput'),'branch name keyboard binding');
ok(a.includes('branchNameKeyboardDirection=dir'),'branch name direction retained across render');
let dir=mapSearchDirectionAfterEvent('ltr','ش','insertText');
ok(dir==='rtl','Persian keyboard branch name RTL');
dir=mapSearchDirectionAfterEvent(dir,null,'deleteContentBackward');
ok(dir==='rtl','branch name RTL retained after clear');
dir=mapSearchDirectionAfterEvent(dir,'Woodbridge','insertFromPaste');
ok(dir==='rtl','paste does not break branch name keyboard direction');
dir=mapSearchDirectionAfterEvent(dir,'W','insertText');
ok(dir==='ltr','Latin keyboard branch name LTR');
dir=mapSearchDirectionAfterEvent(dir,null,'deleteContentBackward');
ok(dir==='ltr','branch name LTR retained after clear');
// Item 3: show-on-map button and read-only view.
ok(a.includes('data-show-branch-map="')&&a.includes('t("showOnMap")'),'each branch card show button');
ok(a.includes('class="branchActions"')&&css.includes('.branchActions .branchShowMap{flex:1 1 100%}'),'tidy full-width show action above edit/delete');
ok(css.includes('@media(max-width:560px){.branchActions{flex-basis:100%'),'mobile branch actions fit');
ok(a.includes('data-branch-map-msg="')&&a.includes('t("branchMapNoCoords")'),'missing coords in-page message');
const view=a.slice(a.indexOf('function openSharedMapView'),a.indexOf('function branchesPanelHtml'));
ok(view.includes('branch.name')&&view.includes('branch.address'),'view shows branch name and address');
ok(view.includes('branchMapPin')&&view.includes('branchMapExactPoint')&&view.includes('branchMapRadiusCircle'),'view marker red dot radius');
ok(view.includes('mapRadiusDiameterPx(')&&view.includes('state.radiusM,lat,state.zoom'),'view true-metre zoom-scaled radius');
ok(view.includes('data-map-zoom')&&view.includes('map.on("move",sync)'),'view zoom and pan');
ok(view.includes('branchMapCancel')&&view.includes('cleanup'),'view close');
ok(!view.includes('saveBranch(')&&!view.includes('WGSupa.')&&!view.includes('branchSave'),'view cannot edit or save branch');
ok(view.includes('mapOwnBranchLabels(activeOrg(),branchRows)'),'view own-org labels only');
ok(!view.includes('closeGoogleWeb('),'shared view cleanup must not call picker-only closeGoogleWeb');
ok(view.includes('registerMapModalHistory'),'shared view phone Back closes modal');
ok(view.includes('branchMapClose\").onclick=function(){cleanup(false);}'),'shared view X closes');
ok(view.includes('branchMapCancel\").onclick=function(){cleanup(false);}'),'shared view Close button closes');
ok(view.includes('if(e.target===wrap)cleanup();'),'shared view backdrop closes');
ok(view.includes('e.key==="Escape"'),'shared view Escape closes');
ok(a.includes('mapModalIgnorePop'),'nested Google close does not close picker via popstate');
ok(a.includes('googleReleaseHistory=registerMapModalHistory'),'Google modal phone Back closes only Google');
const dev=root.endsWith('-dev');
ok(idx.includes(dev?'DEV 3.43':'Version 5.33'),'version bumped');
ok(sw.includes(dev?'workhours-group-dev-v237':'workhours-group-v367'),'cache bumped');
console.log('branch-map-labels-view',n,'checks passed');

const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),dev=path.join(root,'..','workhours-group-dev');
let n=0;function ok(v,m){assert.ok(v,m);n++}
for(const dir of [root,dev]){
 const auth=fs.readFileSync(path.join(dir,'auth.js'),'utf8');
 const client=fs.readFileSync(path.join(dir,'supabase-client.js'),'utf8');
 ok(auth.includes('geofencePolicyHtml(m,"memberEditGeofencePolicy")'),'member edit geofence tick');
 ok(auth.indexOf('memberEditGeofencePolicy')>auth.indexOf('memberEditLocationPolicy'),'geofence near photo/location');
 ok(auth.includes('return true; }\n  function geofencePolicyHtml'),'default on');
 ok(auth.includes('شما در محدوده نیستید'),'outside message');
 ok(auth.includes('clockDistanceM(gps,branch)>Number(branch.radius_m)'),'selected branch allowed radius');
 const punch=auth.slice(auth.indexOf('function doClockPunch'),auth.indexOf('function settingsHasContent'));
 ok(punch.indexOf('outsideGeofence')<punch.indexOf('clockBusy=false;start(gps)'),'outside check before photo starts');
 ok(punch.includes('requestFreshClockGps(o)'),'fresh GPS request on every geofence attempt');
 ok(auth.includes('maximumAge:0'),'geofence location never cached');
 ok(auth.includes('clockGps=null;clockGpsAt=0;clockGpsOrg=o.id;'),'stale GPS cleared before attempt');
 ok(punch.includes('askConfirm(t("geofenceLocationPrompt")'),'location off/denied prompts every attempt');
 ok(punch.includes('if(retry){attemptGeofence();return;}'),'retry asks phone again');
 ok(punch.indexOf('geofenceLocationFailed')<punch.indexOf('clockBusy=false;start(gps)'),'denied location blocks photo and punch');
 ok(auth.includes('لوکیشن گوشی را روشن کنید'),'Persian enable-location prompt');
 ok(auth.includes('if(!latRaw||!lngRaw)'),'branch coordinates required');
 ok(auth.includes('لوکیشن این بخش تعریف نشده است. لطفا با مدیر مجموعه تماس بگیرید'),'employee told to contact manager for missing branch location');
 ok(auth.includes('branchLocationCompleteManager')&&auth.includes('editingBranch=branch||null'),'manager prompted to complete branch location');
 ok(punch.includes('orgTab="definitions"')&&punch.includes('scrollToEditSelector(branch?"#addBranchFold":"#branchesCard")'),'manager taken to branch edit');
 ok(!punch.includes('msg=t("branchLocationRequired")'),'punch no longer tells employee to enter coordinates');
 ok(client.includes('member_geofence_policies')&&client.includes('set_member_geofence_policy'),'geofence RPC client');
}
const sql=fs.readFileSync(path.join(root,'supabase/geofence.sql'),'utf8');
ok(sql.includes('geofence_required boolean not null')&&sql.includes('default true'),'SQL default on');
ok(sql.includes("raise exception 'outside_geofence'"),'SQL outside block');
ok(sql.includes('>b.radius_m'),'SQL branch radius');
ok(sql.includes('branches_guard_location'),'SQL branch location required');
ok(fs.readFileSync(path.join(root,'supabase/schema.sql'),'utf8').includes('member_geofence_policies'),'schema geofence');
ok(fs.readFileSync(path.join(root,'supabase/schema.sql'),'utf8').includes('radius_m int not null default 50'),'schema radius default 50');
ok(fs.readFileSync(path.join(root,'supabase/setup.sql'),'utf8').includes('radius_m int not null default 50'),'setup radius default 50');
ok(fs.readFileSync(path.join(root,'supabase/branch-radius-default-50.sql'),'utf8').includes('alter column radius_m set default 50'),'radius default migration');
ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('Version 5.32'),'normal version');
ok(fs.readFileSync(path.join(dev,'index.html'),'utf8').includes('DEV 3.42'),'DEV version');
console.log('geofence: '+n+' checks passed');

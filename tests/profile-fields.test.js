"use strict";
const assert = require("assert");
const fs = require("fs");
const WGProfile = require("../profile-fields.js");
let n = 0;
function eq(a,b,m){ assert.strictEqual(a,b,m); n++; }
function deep(a,b,m){ assert.deepStrictEqual(a,b,m); n++; }

/* ورژن 3.14: first name, last name, phone, gender recorded for every user. */
eq(WGProfile.validPhone("+1 416 555 0123"), true, "country code phone");
eq(WGProfile.validPhone("416-555-0123"), true, "dashed phone");
eq(WGProfile.validPhone("(416) 555.0123"), true, "parenthesized phone");
eq(WGProfile.validPhone("123"), false, "too short phone");
eq(WGProfile.validPhone("call me"), false, "letters rejected");
eq(WGProfile.validPhone(""), false, "empty phone");
eq(WGProfile.composeName("Davoud", "Dehvan"), "Davoud Dehvan", "composed display name");
deep(WGProfile.splitName("David Dehvan"), {first:"David",last:"Dehvan"}, "split old name");
deep(WGProfile.splitName(""), {first:"",last:""}, "split empty");
eq(WGProfile.complete({first_name:"A",last_name:"B",phone:"+1 416 555 0123",gender:"female"}), true, "complete profile");
eq(WGProfile.complete({first_name:"A",last_name:"B"}), true, "2.23 names only, no phone/gender");
eq(WGProfile.complete({first_name:"A",last_name:"",phone:"+1 416 555 0123",gender:"male"}), false, "last name required");
deep(WGProfile.missing({display_name:"David Dehvan"}, {}), ["phone","gender"], "2.23 phone/gender completed inside account, prompt stays");
deep(WGProfile.missing({}, {first_name:"A",last_name:"B",phone:"4165550123",gender:"prefer_not_to_say"}), [], "metadata fallback before SQL");
deep(WGProfile.missing({first_name:"A",last_name:"B",phone:"4165550123",gender:"male"}, {}), [], "columns after SQL");

const auth = fs.readFileSync(__dirname + "/../auth.js", "utf8");
const client = fs.readFileSync(__dirname + "/../supabase-client.js", "utf8");
const index = fs.readFileSync(__dirname + "/../index.html", "utf8");
const sw = fs.readFileSync(__dirname + "/../sw.js", "utf8");
const sql = fs.readFileSync(__dirname + "/../supabase/profile-fields.sql", "utf8");
["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"].forEach(function(code){
  assert.ok(auth.includes(code + ":{firstName:"), code + " profile strings"); n++;
});
assert.ok(!auth.includes('profileFieldsHtml("supa"'), "2.23 registration email+password only, no name/phone/gender"); n++;
assert.ok(!auth.includes("!profile.gender") && !auth.includes("validPhone(profile.phone)"), "2.23 registration not blocked by phone/gender"); n++;
assert.ok(auth.includes("if(f.phone&&!WGProfile.validPhone(f.phone))"), "2.23 profile phone optional"); n++;
assert.ok(auth.includes('profileFieldsHtml("profile"'), "profile edit collects fields"); n++;
assert.ok(auth.includes("profileIncomplete"), "existing users prompted, not blocked"); n++;
assert.ok(!auth.includes("WGProfile.complete(readProfileFields"), "2.23 signup not blocked by profile fields"); n++;
assert.ok(!auth.includes("supaName"), "single name field replaced"); n++;
assert.ok(client.includes("first_name: p.first_name"), "client saves first name"); n++;
assert.ok(client.includes("profileSetup"), "graceful fallback before SQL"); n++;
assert.ok(index.includes("profile-fields.js"), "profile script loaded"); n++;
assert.ok(index.includes("Version 3.75"), "version 2.68"); n++;
assert.ok(sw.includes("workhours-group-v214"), "cache v107"); n++;
["first_name","last_name","phone","gender"].forEach(function(col){
  assert.ok(sql.includes("add column if not exists " + col), "sql adds " + col); n++;
});
assert.ok(sql.includes("profiles_gender_check"), "sql gender constraint"); n++;


/* ورژن 3.14 regression (Davoud Dec 20 11:36): phone/gender saved with a
   success message but not persisted. Cause: ensureProfile(null) on every
   load upserted phone/gender="" from empty auth metadata, wiping them;
   and a 0-row PATCH was treated as success. */
assert.ok(client.includes("profileNotSaved"), "verify-after-save flag"); n++;
assert.ok(auth.includes("profileNotSaved"), "clear error shown, no false success"); n++;
["en","fr","tr","fa","az","es","ru","ar","pa","hi","zh","it","tl","uk"].forEach(function(code){
  assert.ok(auth.includes(code + ":{firstName:") && auth.split(code + ":{firstName:")[1].includes("profileNotSaved:"), code + " profileNotSaved string"); n++;
});

global.WGSupabaseConfig = { url: "https://example.supabase.co", publishableKey: "pk" };
var store = {};
global.localStorage = {
  getItem: function(k){ return store[k] || null; },
  setItem: function(k,v){ store[k] = v; },
  removeItem: function(k){ delete store[k]; }
};
store["wg-supa-session"] = JSON.stringify({
  access_token: "tok", refresh_token: "ref", expires_at: Date.now() + 3600000,
  user: { id: "u1", email: "david.dehvan@gmail.com",
          user_metadata: { display_name: "Davoud Dehvan" } }
});
var calls = [];
var patchRows = [], savedRow = null;
global.fetch = function(url, opts){
  calls.push({ url: url, method: opts.method, body: opts.body ? JSON.parse(opts.body) : null });
  var data = [];
  if (url.includes("/auth/v1/user")) data = { id: "u1" };
  else if (url.includes("my_blocked")) data = false;
  if (opts.method === "PATCH") data = patchRows;
  else if (opts.method === "GET" && url.includes("/profiles?")) data = savedRow ? [savedRow] : [];
  else if (opts.method === "POST") data = [{ id: "u1" }];
  return Promise.resolve({ ok: true, status: 200,
    text: function(){ return Promise.resolve(JSON.stringify(data)); } });
};
delete require.cache[require.resolve("../supabase-client.js")];
var WGSupa = require("../supabase-client.js");
var fields = { first_name: "Davoud", last_name: "Dehvan",
               phone: "+1 416 555 0123", gender: "male" };

(async function(){
  /* 1. Load-time ensureProfile(null) must not send empty phone/gender. */
  calls = [];
  await WGSupa.ensureProfile(null, "fa");
  var upsert = calls.find(function(c){ return c.url.includes("/profiles?on_conflict=id"); });
  assert.ok(upsert, "ensureProfile upserts"); n++;
  assert.ok(!("phone" in upsert.body), "load does not wipe phone"); n++;
  assert.ok(!("gender" in upsert.body), "load does not wipe gender"); n++;
  assert.ok(!("first_name" in upsert.body), "load does not wipe first name"); n++;

  /* 2. Registration values still upsert. */
  calls = [];
  await WGSupa.ensureProfile(fields, "fa");
  upsert = calls.find(function(c){ return c.url.includes("/profiles?on_conflict=id"); });
  eq(upsert.body.phone, fields.phone, "registration phone upserted");
  eq(upsert.body.gender, "male", "registration gender upserted");

  /* 3. 0-row PATCH rejects instead of false success. */
  patchRows = []; savedRow = null;
  await assert.rejects(WGSupa.updateProfile(fields),
    function(e){ return e.profileNotSaved === true; }, "0-row update rejected"); n++;

  /* 4. PATCH ok but re-read shows old values: rejects. */
  patchRows = [{ id: "u1" }];
  savedRow = { id: "u1", first_name: "Davoud", last_name: "Dehvan", phone: "", gender: "" };
  await assert.rejects(WGSupa.updateProfile(fields),
    function(e){ return e.profileNotSaved === true; }, "unpersisted save rejected"); n++;

  /* 5. Persisted values resolve with the verified row. */
  savedRow = Object.assign({ id: "u1" }, fields);
  var row = await WGSupa.updateProfile(fields);
  eq(row.phone, fields.phone, "verified phone returned");
  eq(row.gender, "male", "verified gender returned");

  console.log("profile-fields tests passed:", n);
})().catch(function(e){ console.error(e); process.exit(1); });

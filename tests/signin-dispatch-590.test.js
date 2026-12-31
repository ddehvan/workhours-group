"use strict";const assert=require("assert"),fs=require("fs"),path=require("path"),vm=require("vm");
const root=path.join(__dirname,"..");let n=0;const ok=(c,m)=>{assert.ok(c,m);n++};
(async()=>{
 const calls=[];let passwordCalls=0;
 const fetch=(url,opts)=>{calls.push(url);
   if(url.includes("grant_type=password")){passwordCalls++;
     if(passwordCalls===1)return Promise.reject(new TypeError("Failed to fetch"));
     return Promise.resolve({ok:true,text:()=>Promise.resolve(JSON.stringify({access_token:"a",refresh_token:"r",expires_in:3600,user:{id:"u"}}))});}
   return new Promise(()=>{});}; // background reads hang forever
 const store={};const ctx={console,setTimeout,clearTimeout,Promise,JSON,Date,Math,Object,Array,String,Number,RegExp,Error,TypeError,AbortController,CustomEvent:class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
  window:{dispatchEvent(){},console},navigator:{},location:{protocol:"https:",origin:"https://x",pathname:"/",hash:""},
  localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},
  WGSupabaseConfig:{url:"https://db.example",publishableKey:"pk"},fetch};
 ctx.window.window=ctx.window;vm.createContext(ctx);
 vm.runInContext(fs.readFileSync(path.join(root,"supabase-client.js"),"utf8"),ctx);
 // saturate background queue with hanging reads
 for(let i=0;i<8;i++)ctx.WGSupa.request("GET","/rest/v1/records?select=id");
 const before=calls.length;
 const p=ctx.WGSupa.signIn("home@example.com","secret123");
 ok(calls.length===before+1&&calls[calls.length-1].includes("grant_type=password"),"signIn fetch dispatched synchronously despite hanging bg reads");
 const data=await p;
 ok(data.access_token==="a","retry once after network failure succeeds");
 ok(passwordCalls===2,"exactly one retry");
 // invalid credentials: no retry
 let pc2=0;ctx.fetch=(url)=>{if(url.includes("grant_type=password")){pc2++;return Promise.resolve({ok:false,status:400,text:()=>Promise.resolve(JSON.stringify({error_code:"invalid_credentials",msg:"Invalid login credentials"}))});}return new Promise(()=>{});};
 // fetch is captured as global at call time in vm? rawReqNow references fetch global -> ctx.fetch replacement works
 await assert.rejects(ctx.WGSupa.signIn("home@example.com","wrong"),e=>e.signInStage==="password-fetch"&&e.status===400);n++;
 ok(pc2===1,"no retry on invalid credentials");
 const src=fs.readFileSync(path.join(root,"supabase-client.js"),"utf8");
 ok(src.includes('grant_type=password") >= 0 ? 30000'),"30s sign-in timeout");
 ok(src.includes("rawReqNow(\"POST\", \"/auth/v1/token?grant_type=password\""),"direct rawReqNow bypass");

 // deferred refresh must not block load
 const store2={"wg-supa-session":JSON.stringify({access_token:"old",refresh_token:"r1",expires_at:Date.now()-1000,user:{id:"u"}})};
 const ctx2={console,setTimeout,clearTimeout,Promise,JSON,Date,Math,Object,Array,String,Number,RegExp,Error,TypeError,AbortController,CustomEvent:class{constructor(t,o){this.detail=o&&o.detail}},window:{dispatchEvent(){},console},navigator:{},location:{protocol:"https:",origin:"https://x",pathname:"/",hash:""},localStorage:{getItem:k=>store2[k]||null,setItem:(k,v)=>store2[k]=v,removeItem:k=>delete store2[k]},WGSupabaseConfig:{url:"https://db.example",publishableKey:"pk"},
  fetch:(url)=>{ if(url.includes("grant_type=refresh_token"))return Promise.reject(new TypeError("Failed to fetch"));
    return Promise.resolve({ok:true,text:()=>Promise.resolve(JSON.stringify([{id:1}]))});}};
 vm.createContext(ctx2);vm.runInContext(fs.readFileSync(path.join(root,"supabase-client.js"),"utf8"),ctx2);
 const rows=await ctx2.WGSupa.request("GET","/rest/v1/records?select=id");
 ok(Array.isArray(rows)&&rows[0].id===1,"deferred refresh does not block load, proceeds with existing session");
 const authSrc=fs.readFileSync(path.join(root,"auth.js"),"utf8");
 ok(!/session_refresh_deferred\|failed to fetch/.test(authSrc),"deferred never maps to could-not-reach");
 console.log("signin-dispatch-590",n,"passed");process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});

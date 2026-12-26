import test from 'node:test';
import assert from 'node:assert/strict';
import {handle,design} from '../worker.mjs';
const d={name:'Alex',title:'Rumbo',model:'classic',scene:'nubes',color:'#F5BD58',tag:'#e8b765',stickers:[],zone:'America/Tegucigalpa'};
const url='https://maleta.test';
const req=(action,data,origin=url)=>new Request(url+'/api/'+action,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)});
test('reject invalid designs',()=>{assert.equal(design(d).zone,d.zone);assert.throws(()=>design({...d,zone:'INVALID'}));assert.throws(()=>design({...d,color:'url(x)'}));assert.throws(()=>design({...d,stickers:new Array(8).fill({})}))});
test('cross origin, invalid owner and missing secrets fail closed',async()=>{assert.equal((await handle(req('create',{design:d},'https://evil.test'),{})).status,400);assert.equal((await handle(req('owner',{code:'ABCDEFG234',secret:'a'}),{})).status,403);assert.equal((await handle(req('create',{design:d}),{})).status,503)});
test('Turnstile denies invalid token before database',async()=>{const prior=globalThis.fetch;let calls=0;globalThis.fetch=async()=>{calls++;return Response.json({success:false})};try{let r=await handle(req('create',{design:d,token:'invalid'}),{TURNSTILE_SITE_KEY:'site',TURNSTILE_SECRET_KEY:'secret'});assert.equal(r.status,403);assert.equal(calls,1)}finally{globalThis.fetch=prior}});
test('create verifies challenge, sends only hash to DB and returns private code',async()=>{const prior=globalThis.fetch;let args;globalThis.fetch=async(u,opts)=>{if(u.includes('siteverify'))return Response.json({success:true,action:'create',hostname:'maleta.test'});args=JSON.parse(opts.body);return Response.json({...args.p_data,code:args.p_code,gifts:[],closed:false})};try{const r=await handle(req('create',{design:d,token:'verified'}),{TURNSTILE_SITE_KEY:'site',TURNSTILE_SECRET_KEY:'secret',SUPABASE_URL:'https://db.test',SUPABASE_SECRET_KEY:'sb_secret_test'});assert.equal(r.status,200);let b=await r.json();assert.equal(b.privateCode.length,26);assert.equal(args.p_hash.length,64);assert.ok(!JSON.stringify(args).includes(b.privateCode));assert.equal(r.headers.get('cache-control'),'no-store')}finally{globalThis.fetch=prior}});
test('create records only edge country, not spoofed design or headers on direct worker',async()=>{
  const prior=globalThis.fetch;
  let args;
  globalThis.fetch=async(u,opts)=>{if(u.includes('siteverify'))return Response.json({success:true,action:'create',hostname:'maleta.test'});args=JSON.parse(opts.body);return Response.json({code:args.p_code,gifts:[],closed:false})};
  const request=req('create',{design:{...d,creator_country:'US'},token:'verified'});
  request.headers.set('X-ML-Country','US');
  Object.defineProperty(request,'cf',{value:{country:'HN',city:'ignored',latitude:'ignored'}});
  try {const res=await handle(request,{TURNSTILE_SITE_KEY:'site',TURNSTILE_SECRET_KEY:'secret',SUPABASE_URL:'https://db.test',SUPABASE_SECRET_KEY:'sb_secret_test'});assert.equal(res.status,200);assert.equal(args.p_data.creator_country,'HN');assert.ok(!JSON.stringify(args).includes('ignored'));assert.ok(!('creator_country' in await res.json()));} finally {globalThis.fetch=prior}
});

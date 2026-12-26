const encoder=new TextEncoder();
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const code=(n)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>alphabet[b&31]).join('');
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
const codeRE=/^[A-HJ-NP-Z2-9]{10}$/;
const secretRE=/^[A-HJ-NP-Z2-9]{26}$/;
const hex=/^#[0-9a-f]{6}$/i;
const countryCode=value=>typeof value==='string'&&/^[A-Z]{2}$/.test(value)&&value!=='XX'?value:null;
const visitorCountry=req=>countryCode(new URL(req.url).hostname==='maletalista.pages.dev'?req.headers.get('X-ML-Country')??req.cf?.country:req.cf?.country);
const types=['postal','carta','boleto','etiqueta','recuerdo','frase','regalito'];
const caps={adventure:5,classic:7,modern:10,elegant:6};
const text=(s,max,required=true)=>{if(typeof s!=='string'||s.trim().length>max||(required&&!s.trim()))throw Error('bad_request');return s.trim()};
const color=s=>{if(typeof s!=='string'||!hex.test(s))throw Error('bad_request');return s};
const num=(v,lo,hi)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<lo||v>hi)throw Error('bad_request');return v};
function design(d){
 if(!d||!Object.hasOwn(caps,d.model)||!['playa','aeropuerto','ciudad','tren','nocturno','nubes'].includes(d.scene)||!Array.isArray(d.stickers)||d.stickers.length>caps[d.model])throw Error('bad_request');
 const zone=text(d.zone,100);try{new Intl.DateTimeFormat('en',{timeZone:zone})}catch{throw Error('bad_request')}
 const ids=new Set();
 const stickers=d.stickers.map(s=>{let id=text(s.id,40);if(!/^[a-z0-9_-]+$/i.test(id)||ids.has(id)||!['front','back','right','left','top','bottom'].includes(s.face))throw Error('bad_request');ids.add(id);return {id,face:s.face,x:num(s.x,-1,1),y:num(s.y,-1,1),rotation:num(s.rotation,-100000,100000),size:num(s.size,.65,1.25)}});
 return {name:text(d.name,35),title:text(d.title??'',48,false),model:d.model,color:color(d.color),scene:d.scene,tag:color(d.tag),stickers,zone};
}
const messages={bad_request:'Revisa los datos.',unauthorized:'Los códigos no coinciden.',not_found:'Maleta no disponible.',sealed:'El contenido sigue sellado.',closed:'La recepción ya cerró.',challenge:'Completa la verificación de seguridad e inténtalo de nuevo.',unavailable:'Servicio temporalmente no disponible.'};
const status={bad_request:400,unauthorized:403,not_found:404,sealed:403,closed:409,challenge:403,unavailable:503};
function json(data,code=200){return new Response(JSON.stringify(data),{status:code,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-frame-options':'DENY'}})}
function fail(k){return json({error:k,message:messages[k]||messages.unavailable},status[k]||503)}
async function captcha(req,env,token,action){
 if(!env.TURNSTILE_SECRET_KEY||!env.TURNSTILE_SITE_KEY)throw Error('unavailable');
 if(typeof token!=='string'||!token||token.length>2048)throw Error('challenge');
 const data=new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:token});
 const ip=req.headers.get('CF-Connecting-IP');if(ip)data.set('remoteip',ip);
 const r=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:data});
 const v=await r.json();if(!r.ok||!v.success||v.action!==action||v.hostname!==new URL(req.url).hostname)throw Error('challenge');
}
async function rpc(env,args){
 if(!env.SUPABASE_SECRET_KEY||!env.SUPABASE_URL)throw Error('unavailable');
 const key=env.SUPABASE_SECRET_KEY;
 const headers={'apikey':key,'content-type':'application/json'};
 if(key.startsWith('eyJ'))headers.Authorization='Bearer '+key;
 const r=await fetch(env.SUPABASE_URL+'/rest/v1/rpc/ml_action',{method:'POST',headers,body:JSON.stringify(args)});
 if(!r.ok){const e=await r.json().catch(()=>({}));if(e.message==='closed')throw Error('closed');if(e.code==='23505')throw Error('collision');throw Error('unavailable')}
 const data=await r.json();if(data.error)throw Error(data.error);return data;
}
async function handle(req,env){
 const u=new URL(req.url), path=u.pathname;
 if(!path.startsWith('/api/')){
   const r=await env.ASSETS.fetch(req);const out=new Response(r.body,r);
   out.headers.set('Referrer-Policy','no-referrer');out.headers.set('X-Content-Type-Options','nosniff');out.headers.set('X-Frame-Options','DENY');
   out.headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data:; connect-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'");
   return out;
 }
 if(path==='/api/config'&&req.method==='GET')return env.TURNSTILE_SITE_KEY?json({siteKey:env.TURNSTILE_SITE_KEY}):fail('unavailable');
 if(req.method!=='POST'||req.headers.get('Origin')!==u.origin||!req.headers.get('content-type')?.startsWith('application/json'))return fail('bad_request');
 const action=path.slice(5);if(!['create','public','owner','edit','send','unpack','read'].includes(action))return fail('bad_request');
 try{
   const reader=req.body?.getReader();if(!reader)throw Error('bad_request');let chunks=[],length=0;
   while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>20000){await reader.cancel();throw Error('bad_request')}chunks.push(value)}
   const b=JSON.parse(await new Blob(chunks).text());
   if(['create','send'].includes(action)||(action==='owner'&&b.challenge))await captcha(req,env,b.token,action);
   if(action==='create'){
     const d=design(b.design),secret=code(26);
     d.creator_country=visitorCountry(req);
     for(let i=0;i<3;i++){try{return json({...await rpc(env,{p_action:action,p_code:code(10),p_hash:await hash(secret),p_data:d}),privateCode:secret})}catch(e){if(e.message!=='collision')throw e}}
     throw Error('unavailable');
   }
   if(!codeRE.test(b.code))throw Error('not_found');
   const owning=['owner','edit','unpack','read'].includes(action);
   if(owning&&!secretRE.test(b.secret))throw Error('unauthorized');
   let data={};
   if(action==='edit')data=design(b.design);
   if(action==='send'){const d=b.gift;if(!d||!types.includes(d.type))throw Error('bad_request');data={type:d.type,color:color(d.color),sender:text(d.sender,35),message:text(d.message,500)}}
   if(action==='read'){if(typeof b.id!=='string'||! /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(b.id))throw Error('bad_request');data={id:b.id}}
   return json(await rpc(env,{p_action:action,p_code:b.code,p_hash:owning?await hash(b.secret):null,p_data:data}));
 }catch(e){return fail(Object.hasOwn(status,e.message)?e.message:'unavailable')}
}
export default {fetch:handle};
export {design,handle};

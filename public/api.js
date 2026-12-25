const BetaAPI=(()=>{
 let cfg, script;
 async function config(){if(!cfg)cfg=fetch('/api/config',{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('El servidor aún no está configurado.');return r.json()}).catch(e=>{cfg=null;throw e});return cfg}
 async function load(){if(window.turnstile)return;if(!script)script=new Promise((resolve,reject)=>{let s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.onload=resolve;s.onerror=()=>{s.remove();script=null;reject(Error('No se pudo cargar la verificación.'))};document.head.append(s)});return script}
 async function challenge(action){
  const {siteKey}=await config();await load();
  return new Promise((resolve,reject)=>{
   let overlay=document.createElement('section');overlay.className='beta-challenge';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
   overlay.innerHTML='<div class="panel"><h3>Verificación de seguridad</h3><p>Confirma que eres una persona.</p><div></div><button class="outline small">Cancelar</button></div>';document.body.append(overlay);
   let widget,timer,done=false;const finish=(ok,v)=>{if(done)return;done=true;clearTimeout(timer);try{window.turnstile.remove(widget)}catch{}overlay.remove();ok?resolve(v):reject(Error(v))};
   overlay.querySelector('button').onclick=()=>finish(false,'Verificación cancelada.');
   timer=setTimeout(()=>finish(false,'La verificación expiró.'),300000);
   try{widget=window.turnstile.render(overlay.querySelector('.panel > div'),{sitekey:siteKey,action,callback:t=>finish(true,t),'error-callback':()=>finish(false,'No se pudo verificar. Intenta otra vez.'),'expired-callback':()=>finish(false,'La verificación expiró.')})}catch{finish(false,'No se pudo verificar.')}
  })
 }
 async function call(action,payload={},verify=false){if(verify)payload={...payload,token:await challenge(action),challenge:true};const r=await fetch('/api/'+action,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload),cache:'no-store'});const data=await r.json().catch(()=>({}));if(!r.ok){const e=Error(data.message||'No se pudo conectar. Intenta otra vez.');e.code=data.error;throw e}return data}
 return {call};
})();

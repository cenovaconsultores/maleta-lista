const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('public/app.js','utf8'),render=fs.readFileSync('public/render3d.js','utf8');
test('dragging and keyboard cannot tilt the closed WebGL/Canvas suitcase',()=>{
 const code=render.slice(render.indexOf("canvas.addEventListener('pointerdown'"),render.indexOf("canvas.addEventListener('webglcontextlost'"));
 const listeners={},angle={yaw:-26,pitch:-5},canvas={addEventListener(k,fn){listeners[k]=fn},setPointerCapture(){}};
 const ctx={canvas,window:{addEventListener(){}},angle,config:{editable:false},forcedOpen:0,spinDrag:null,update(){},stickerPending:null,stickerSelect:null,clickHandler:null};
 vm.runInNewContext(code,ctx);
 listeners.pointerdown({button:0,pointerId:1,clientX:0,clientY:0});listeners.pointermove({pointerId:1,clientX:100,clientY:500});assert.equal(angle.yaw,22);assert.equal(angle.pitch,-5);
 listeners.pointerup({pointerId:1});listeners.keydown({key:'ArrowUp',preventDefault(){throw Error('vertical arrows should scroll')}});assert.equal(angle.pitch,-5);
 listeners.keydown({key:'ArrowRight',preventDefault(){}});assert.equal(angle.yaw,40);listeners.lostpointercapture();assert.equal(ctx.spinDrag,null);
});
function motion(reduced=false){
 let seq=0,queue=new Map(),current,stopped=false,observers=[],delays=[];
 function element(){return {isConnected:true,textContent:'',listeners:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},setAttribute(){},addEventListener(k,fn){this.listeners[k]=fn},querySelector(){return null},querySelectorAll(){return []}}}
 const hero=element(),word=element(),label=element(),win=element(),copy=element(),steps=element(),doc=element();doc.hidden=false;
 let ctx={tr:s=>s,$:s=>({'.hero-3d':hero,'#heroWord':word,'#heroModelLabel':label,'.festive-copy':copy,'.festive-steps':steps}[s]),window:Object.assign(win,{matchMedia(){return {matches:reduced,addEventListener(){}}}}),document:doc,AbortController,landingDraft:{stickers:[]},MODELS:[['classic','Carry-on'],['adventure','Mochila'],['modern','Maleta grande'],['elegant','Bolso']],COLORS:[['Amarillo','#F5BD58'],['Turquesa','#399F98'],['Rosa','#D4A0A4'],['Azul','#36546A']],Maleta3D:{patch(v){current=v},normalizeStickers(v){return v}},setTimeout(f,ms){delays.push(ms);queue.set(++seq,f);return seq},clearTimeout(i){queue.delete(i)},IntersectionObserver:class{constructor(f){this.f=f;observers.push(this)}observe(){}disconnect(){stopped=true}unobserve(){}}};
 vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('const HERO_VARIANTS='),source.indexOf('function home(){'))+'setupHomeMotion()',ctx);
 function advance(){let next=queue.entries().next().value;if(next){queue.delete(next[0]);next[1]()}}
 return {advance,queue,delays,win,word,label,hero,ctx,current:()=>current,stopped:()=>stopped,observers}
}
test('homepage alternates all four original model/color pairs, then loops',()=>{const f=motion();for(const model of ['adventure','modern','elegant','classic']){f.advance();f.advance();assert.equal(f.current().model,model)}assert.equal(f.word.textContent,'buenos deseos')});
test('homepage plays by default, uses faster timing, and contains no pause button',()=>{const f=motion();assert.equal(f.queue.size,1);assert.equal(f.delays[0],2100);f.advance();assert.equal(f.delays[1],180);assert.doesNotMatch(source,/id="heroPause"/);assert.doesNotMatch(source,/class="firework fw1"/)});
test('drag holds the model only while interacting; release resumes automatically',()=>{const f=motion();f.advance();f.hero.listeners.pointerdown({button:0,pointerId:7,target:{closest:()=>true}});assert.equal(f.queue.size,0);f.win.listeners.pointerup({pointerId:8});assert.equal(f.queue.size,0);f.win.listeners.pointerup({pointerId:7});assert.equal(f.queue.size,1);f.advance();f.advance();assert.equal(f.current().model,'adventure');vm.runInContext('stopHomeMotion()',f.ctx);assert.equal(f.queue.size,0);assert.equal(f.stopped(),true)});
test('reduced motion does not start autoplay',()=>{assert.equal(motion(true).queue.size,0)});
test('all three welcome steps render their original sticker art without adding selectable stickers',()=>{
 const ids=['personaliza','comparte','abre'];let calls=0;
 const context=new Proxy({},{get(t,k){return k in t?t[k]:(...args)=>{calls++}},set(t,k,v){t[k]=v;return true}});
 const nodes=ids.map(stepArt=>({dataset:{stepArt},getContext(){return context}}));
 for(const k of ids)assert.match(source,new RegExp('data-step-art="'+k+'"'));
 const ctx={root:{querySelectorAll(s){return s==='canvas[data-step-art]'?nodes:[]}}};
 vm.runInNewContext(render+'\nMaleta3D.renderArt(root);if(Maleta3D.COLLECTION.some(s=>["personaliza","comparte","abre"].includes(s[0])))throw Error("not isolated");',ctx);
 assert.ok(calls>100);assert.ok(nodes.every(c=>c.dataset.artReady==='1'&&c.width===256&&c.height===256));
});

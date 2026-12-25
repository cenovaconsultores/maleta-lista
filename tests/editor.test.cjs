const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||'public/app.js','utf8');
function fixture(){
 const listeners=new Map(),ghosts=new Set();let placed=0,selected=0;
 function target(){return {isConnected:true,addEventListener(k,fn,o){if(!listeners.has(k))listeners.set(k,[]);listeners.get(k).push({fn,signal:o?.signal})}}}
 const dock=target(),win=target(),doc=target();
 const button={dataset:{palette:'tacos'},setPointerCapture(){this.captured=true},hasPointerCapture(){return this.captured},releasePointerCapture(){this.captured=false}};
 const input={};
 const document=Object.assign(doc,{hidden:false,querySelectorAll(){return [...ghosts]},body:{appendChild(c){ghosts.add(c)}},createElement(){return {style:{},setAttribute(){},remove(){ghosts.delete(this)}}}});
 const ctx={window:win,document,AbortController,Date,Math,editor:{stickers:[]},$:(s)=>s==='.sticker-dock'?dock:input,Maleta3D:{drawSticker(){},projectPlace:()=>({face:'front',x:0,y:0})},applySticker(){placed++},selectPalette(){selected++},selectPlaced(){selected++},cancelPalette(){},toast(){}};
 vm.createContext(ctx);const a=source.indexOf("let stickerCategory="),b=source.indexOf("const suitcaseName=",a);const c=source.indexOf("function bindDock()"),d=source.indexOf("function renderEditor()",c);
 assert(a>=0&&b>a&&c>=0&&d>c);
 vm.runInContext(source.slice(a,b)+source.slice(c,d)+"\nbindDock();",ctx);
 function emit(k,e={}){for(let l of listeners.get(k)||[])if(!l.signal?.aborted)l.fn({pointerId:1,button:0,buttons:1,pointerType:'mouse',isPrimary:true,clientX:0,clientY:0,target:{closest:()=>button},...e})}
 const move=()=>{emit('pointerdown');emit('pointermove',{clientX:20,clientY:20});assert.equal(ghosts.size,1)};
 return {ctx,emit,move,ghosts,placed:()=>placed,selected:()=>selected};
}
test('editor has correct visual and semantic section order',()=>{const i=source.indexOf('<form class="panel editor-controls"');const form=source.slice(i,source.indexOf('</form>',i));assert.ok(form.indexOf('Elige tu equipaje')<form.indexOf('Personaliza los colores'));assert.ok(form.indexOf('Personaliza los colores')<form.indexOf('Tu escenario'));assert.ok(form.indexOf('Tu escenario')<form.indexOf('Datos de tu maleta'));});
test('tap creates no floating ghost',()=>{const f=fixture();f.emit('pointerdown');f.emit('pointerup');assert.equal(f.ghosts.size,0)});
test('valid drag completes and clears temporary sticker',()=>{const f=fixture();f.move();f.emit('pointerup');assert.equal(f.ghosts.size,0);assert.equal(f.placed(),1)});
for(const event of ['pointercancel','lostpointercapture','blur','pagehide'])test(event+' clears ghost and does not place sticker',()=>{const f=fixture();f.move();f.emit(event);assert.equal(f.ghosts.size,0);assert.equal(f.placed(),0)});
test('mouse release missed / next interaction clears ghost',()=>{const f=fixture();f.move();f.emit('pointermove',{buttons:0});assert.equal(f.ghosts.size,0);f.move();f.emit('pointerdown');assert.equal(f.ghosts.size,0)});
test('route disposal clears temporary sticker and aborts handlers',()=>{const f=fixture();f.move();vm.runInContext('disposeDock()',f.ctx);assert.equal(f.ghosts.size,0);f.emit('pointermove',{clientX:40});assert.equal(f.ghosts.size,0)});

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('public/app.js','utf8');
const extract=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
test('public links strip all query parameters, owner route and private code; demo shares its actual guest route',()=>{
 const ctx={URL,location:{href:'https://example.test/?secret=PRIVATE&utm_source=test#propietario=SECRET'}};
 vm.createContext(ctx);vm.runInContext(extract('function urlFor(', 'function updateHash(')+extract('function inviteLink(', 'function copyPublicLink('),ctx);
 assert.equal(vm.runInContext('inviteLink({code:"ABC234",privateCode:"PRIVATE"})',ctx),'https://example.test/#maleta=ABC234');
 assert.equal(vm.runInContext('inviteLink({code:"DEMO27",isDemo:true})',ctx),'https://example.test/#maleta=DEMO27');
 assert.equal(vm.runInContext('inviteLink({code:"TEST000001",isDemo:true})',ctx),'');
 assert.match(src,/if\(code==='DEMO27'&&!own\)ensureDemo\(\)/);
});
test('share dialog has only image and copy link controls, with no QR assets',()=>{
 const modal=extract('function showShare(', 'let lastRouteHash');
 assert.match(modal,/id="shareCard"/);assert.match(modal,/id="copyInvite"/);
 assert.doesNotMatch(modal,/wa.me|Enviar enlace por WhatsApp|QR/);
 assert.doesNotMatch(src,/drawInviteQR|MaletaQR/);
 assert.ok(!fs.existsSync('public/qr.js'));
 assert.doesNotMatch(fs.readFileSync('public/index.html','utf8'),/qr.js/);
});
test('native-resolution blur spreads highlight smoothly and preserves uniform pixels',()=>{
 const ctx={Uint8ClampedArray};vm.createContext(ctx);vm.runInContext(extract('function blurPixels(', 'function paintMemoryBackground('),ctx);
 const w=31,h=31,data=new Uint8ClampedArray(w*h*4);for(let i=3;i<data.length;i+=4)data[i]=255;
 const mid=(15*w+15)*4;data[mid]=255;ctx.data=data;vm.runInContext('blurPixels(data,31,31,2,2)',ctx);
 assert.ok(data[mid]>0&&data[mid]<255);assert.ok(data[mid+4]>0);assert.ok(data[mid+4]<=data[mid]);assert.equal(data[mid+4*6],0);
 const flat=new Uint8ClampedArray(5*5*4).fill(112);ctx.flat=flat;vm.runInContext('blurPixels(flat,5,5,4,2)',ctx);assert.equal(flat[0],112);assert.equal(flat[1],112);assert.equal(flat[2],112);assert.equal(flat[3],255);
});
test('new headings and singular/plural count are present',()=>{
 assert.match(src,/detalle encontrado en tu maleta/);assert.match(src,/detalles encontrados en tu maleta/);assert.match(src,/Tu maleta ya llegó a su destino, ¡Feliz 2027!/);assert.match(src,/Maleta con destino al 2027/);assert.doesNotMatch(src,/Su viaje al 2027 ya comenzó|Rumbo a 2027/);
});
function memoryFixture(message){const texts=[],fills=[],draws=[],ctx={fillRect(...a){fills.push(a)},createRadialGradient(){return{addColorStop(){}}},fillText(text,x,y){texts.push({text,x,y,font:this.font})},measureText(text){return {width:[...text].length*(parseInt(this.font)||51)*.5}},drawImage(...a){draws.push(a)},save(){},restore(){},beginPath(){},roundRect(){},fill(){},stroke(){}};
 const c={getContext:()=>ctx};const sandbox={document:{createElement:()=>({...c})},tr:s=>s,getType:()=>({title:'Carta',icon:'✉️'}),Maleta3D:{snapshot:()=>({width:800,height:650})},m:{},g:{type:'carta',sender:'María',message},snapshot:{width:800,height:650}};
 vm.createContext(sandbox);vm.runInContext(extract('function drawBrand(', 'function createShareCard('),sandbox);const out=vm.runInContext('createMemoryCard(m,g,snapshot)',sandbox);return {texts,out,draws};
}
test('memory export uses guest-choice emoji and keeps sender next to message for short and long text',()=>{
 for(const msg of ['Gracias por estar.','Un bonito recuerdo '.repeat(26).slice(0,500),'a\n'.repeat(249)+'a']){
 const {texts,out,draws}=memoryFixture(msg);assert.equal(out.width,1080);assert.equal(out.height,1920);
 assert.ok(texts.some(t=>t.text==='✉️'));const sender=texts.at(-1),last=texts.at(-2);assert.equal(sender.text,'Con cariño, María');assert.ok(sender.y-last.y<=150);assert.ok(sender.y<1880);assert.ok(draws.length>=1);assert.ok(texts.some(t=>t.text==='maleta'&&t.x<100));assert.ok(texts.some(t=>t.text==='lista'));assert.ok(texts.some(t=>t.text==='Carta de María'));
 }
 assert.match(src,/memorySnapshot\(m\).*opened:true/);
 assert.doesNotMatch(src,/memory-icon[^\n]*giftThumb\(g\)/);
});

test('luggage list uses the exact same gift-type icon as the selection and message dialog',()=>{
 const owner=extract('function ownerView(', 'function publicView(');
 assert.match(owner,/class="gift-icon" aria-hidden="true"\s*>\$\{getType\(g.type\).icon\}/);
 assert.doesNotMatch(owner,/giftThumb\(g\)/);
 assert.match(src,/\$\{t.icon\}/);assert.match(src,/memory-icon[^\n]*\$\{type.icon\}/);
 assert.match(src,/id:'postal',title:'Postal',icon:/);
});

'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('public/render3d.js','utf8');
const start=source.indexOf('R3.prototype.texture=function');
const end=source.indexOf('R3.prototype.draw=function',start);
assert(start>=0&&end>start);
const context={R3:function(){},document:{createElement:()=>({width:300,height:150})}};
vm.runInNewContext(source.slice(start,end),context);
const constants=['TEXTURE0','TEXTURE_2D','UNPACK_FLIP_Y_WEBGL','RGBA','UNSIGNED_BYTE','TEXTURE_WRAP_S','TEXTURE_WRAP_T','CLAMP_TO_EDGE','TEXTURE_MIN_FILTER','LINEAR_MIPMAP_LINEAR','LINEAR','TEXTURE_MAG_FILTER'];
function checkTexture(w,h,pot){
 const params=new Map();let uploaded=null,mipmaps=0,draws=0;
 const gl=Object.fromEntries(constants.map(c=>[c,c]));
 Object.assign(gl,{createTexture:()=>({}),activeTexture:()=>{},bindTexture:()=>{},pixelStorei:()=>{},texImage2D:(...args)=>{uploaded=args.at(-1)},texParameteri:(_target,key,value)=>params.set(key,value),generateMipmap:()=>mipmaps++});
 const renderer={gl,textures:new Map()};
 const painted=renderer=>{renderer.width=w;renderer.height=h;draws++};
 const tex=context.R3.prototype.texture.call(renderer,'sample',painted);
 assert.equal(uploaded.width,w);assert.equal(uploaded.height,h);
 assert.equal(params.get(gl.TEXTURE_WRAP_S),gl.CLAMP_TO_EDGE);
 assert.equal(params.get(gl.TEXTURE_WRAP_T),gl.CLAMP_TO_EDGE);
 assert.equal(params.get(gl.TEXTURE_MIN_FILTER),pot?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
 assert.equal(params.get(gl.TEXTURE_MAG_FILTER),gl.LINEAR);
 assert.equal(mipmaps,pot?1:0);
 assert.equal(context.R3.prototype.texture.call(renderer,'sample',painted),tex);
 assert.equal(draws,1);
}
checkTexture(128,180,false); // existing rectangular "2027" luggage label
checkTexture(256,256,true); // sticker and gift textures
checkTexture(257,128,false);
checkTexture(128,256,true);
console.log('PASS: WebGL 1 rectangular label and square texture filters, wrapping, mipmaps and cache.');

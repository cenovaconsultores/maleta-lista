import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import proxy from '../pages/proxy.mjs';
test('Pages API forwards the same request to the existing Worker, preserving host and Origin',async()=>{
  const request=new Request('https://maletalista.pages.dev/api/send',{method:'POST',headers:{Origin:'https://maletalista.pages.dev','content-type':'application/json'},body:'{"token":"example"}'});
  let seen;
  const response=await proxy.fetch(request,{MALETA_API:{fetch(req){seen=req;return new Response('ok')}}});
  assert.equal(seen,request);assert.equal(response.status,200);assert.equal(seen.headers.get('Origin'),new URL(seen.url).origin);
  assert.equal(await seen.text(),'{"token":"example"}');
});
test('Pages preview and missing binding fail closed',async()=>{
  const binding={fetch(){throw Error('must not call production')}};
  assert.equal((await proxy.fetch(new Request('https://preview.maletalista.pages.dev/api/config'),{MALETA_API:binding})).status,503);
  assert.equal((await proxy.fetch(new Request('https://maletalista.pages.dev/api/config'),{})).status,503);
});
test('Patreon support is an external safe link with English translation',async()=>{
  const html=await readFile(new URL('../public/index.html',import.meta.url),'utf8');
  const lang=await readFile(new URL('../public/i18n.js',import.meta.url),'utf8');
  assert.match(html,/<footer>.*href="https:\/\/www\.patreon\.com\/cw\/AlexanderApps" target="_blank" rel="noopener noreferrer".*<\/footer>/s);
  assert.ok(lang.includes('Enjoying Maleta Lista? Support my future projects.'));
});
test('Pages overwrites client country with edge-only country',async()=>{
  const request=new Request('https://maletalista.pages.dev/api/create',{method:'POST',headers:{Origin:'https://maletalista.pages.dev','X-ML-Country':'US','content-type':'application/json'},body:'{}'});
  Object.defineProperty(request,'cf',{value:{country:'HN'}});
  let seen;
  await proxy.fetch(request,{MALETA_API:{fetch(req){seen=req;return new Response('ok')}}});
  assert.equal(seen.headers.get('X-ML-Country'),'HN');
  assert.equal(seen.headers.get('Origin'),'https://maletalista.pages.dev');
  assert.equal(await seen.text(),'{}');
});

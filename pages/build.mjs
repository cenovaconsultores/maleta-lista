import { cp, mkdir, rm, copyFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const here = new URL('./', import.meta.url);
const dist = new URL('dist/', here);
await rm(dist, { recursive:true, force:true });
await mkdir(dist, {recursive:true});
await cp(new URL('../public/',here),dist,{recursive:true});
await copyFile(new URL('proxy.mjs',here),new URL('_worker.js',dist));
await writeFile(new URL('_routes.json',dist),JSON.stringify({version:1,include:['/api/*'],exclude:[]}));
await writeFile(new URL('_headers',dist),`/*
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Content-Security-Policy: default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data:; connect-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
`);
console.log('Pages build ready:',fileURLToPath(dist));

// 画像・音をまとめた版(Web)用。assets/ への読み込みを受けて、まとめたファイル(data/)から中身を取り出して返す
const V=new URL(self.location).searchParams.get('v')||'026ee3cdd6';
importScripts('data/index.js?v='+V);
const M=self.TENJO_PACK.m;
const KEY=new TextEncoder().encode('tonarigami-pack-v1'),KN=KEY.length;
const CACHE='tenjo-pack',SHELL='tenjo-shell';
const BASE=new URL('./',self.location).href;
const mem=new Map();   // 中身を取り出したまとめファイル(最近使った数個だけ持っておく)
const wait=new Map();
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  try{const c=await caches.open(CACHE),keep=new Set(M.chunks.map(n=>BASE+'data/'+n));for(const r of await c.keys())if(!keep.has(r.url))await c.delete(r);}catch(x){}
  await self.clients.claim();})());});
async function chunk(ci){
  if(mem.has(ci)){const u=mem.get(ci);mem.delete(ci);mem.set(ci,u);return u;}
  if(wait.has(ci))return wait.get(ci);
  const pr=(async()=>{
    const url=BASE+'data/'+M.chunks[ci];let c=null,r=null;
    try{c=await caches.open(CACHE);r=await c.match(url);}catch(x){}
    if(!r){r=await fetch(url);if(!r.ok)throw new Error('chunk '+ci);if(c){try{await c.put(url,r.clone());}catch(x){}}}
    const t=await r.text(),bin=atob((t.match(/"[A-Za-z0-9+\/=]*"/g)||[]).map(x=>x.slice(1,-1)).join('')),u8=new Uint8Array(bin.length);
    for(let j=0;j<bin.length;j++)u8[j]=bin.charCodeAt(j)^KEY[j%KN];
    mem.set(ci,u8);while(mem.size>3)mem.delete(mem.keys().next().value);
    return u8;})();
  wait.set(ci,pr);try{return await pr;}finally{wait.delete(ci);}
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(!u.href.startsWith(BASE))return;
  const p=decodeURIComponent(u.pathname.slice(new URL(BASE).pathname.length));
  const f=M.files[p];
  if(!f){   // 画像・音以外(index.html など)は、ネットから取りつつ控えを残し、つながらないときは控えを返す(アプリとして入れたとき、オフラインでも開けるように)
    if(e.request.method!=='GET'||p.startsWith('data/p'))return;
    e.respondWith((async()=>{try{const r=await fetch(e.request);if(r&&r.ok){try{const c=await caches.open(SHELL);await c.put(e.request,r.clone());}catch(x){}}return r;}
      catch(x){const m=await caches.match(e.request);if(m)return m;throw x;}})());
    return;}
  e.respondWith((async()=>{
    const u8=await chunk(f[0]),body=u8.subarray(f[1],f[1]+f[2]),size=f[2];
    const rg=e.request.headers.get('range'),m=rg&&/bytes=(\d*)-(\d*)/.exec(rg);
    if(m){let s=m[1]===''?Math.max(0,size-(+m[2])):+m[1],en=m[1]!==''&&m[2]!==''?Math.min(+m[2],size-1):size-1;
      if(s>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
      return new Response(body.slice(s,en+1),{status:206,headers:{'Content-Type':f[3],'Content-Length':String(en-s+1),'Content-Range':'bytes '+s+'-'+en+'/'+size,'Accept-Ranges':'bytes'}});}
    return new Response(body.slice(),{status:200,headers:{'Content-Type':f[3],'Content-Length':String(size),'Accept-Ranges':'bytes'}});
  })());
});

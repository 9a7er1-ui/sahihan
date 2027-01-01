// الصحيحان — العمل دون إنترنت. هذا الملف يُولَّد من tools/sw.template.js بالأمر: python3 tools/build.py
const SHELL='sahihan-shell-@@V@@', DATA='sahihan-data';
const FILES=@@FILES@@;
const CORE=@@CORE@@; // الكتب والغريب والفهارس: تُحفظ عند أول فتح
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(SHELL);await c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})));
  const d=await caches.open(DATA);await Promise.all(CORE.map(async u=>{if(!await d.match(u))await d.add(u).catch(()=>{})}));
  await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('sahihan-shell-')&&k!==SHELL)await caches.delete(k);
  // ما تغيّرت بصمته من البيانات يُحذف القديم منه ويُجلب الجديد، فلا ينقص شيء مما حمّله القارئ
  const L=await(await caches.match('files.json')).json(),d=await caches.open(DATA);
  for(const r of await d.keys()){const u=new URL(r.url),f=u.pathname.split('/').pop().replace('.json.gz','');
    if(!L[f])await d.delete(r);else if(u.search!=='?v='+L[f][0]){await d.add(`data/${f}.json.gz?v=${L[f][0]}`).then(()=>d.delete(r)).catch(()=>{})}}
  await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  if(r.mode==='navigate')return e.respondWith(caches.match('index.html').then(h=>h||fetch(r)));
  const data=u.pathname.includes('/data/');
  e.respondWith((async()=>{const h=await caches.match(r,{cacheName:data?DATA:SHELL});if(h)return h;
    const n=await fetch(r);if(data&&n.ok){const cp=n.clone();e.waitUntil(caches.open(DATA).then(c=>c.put(r,cp)))}return n})())});

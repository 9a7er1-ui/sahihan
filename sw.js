// الصحيحان — العمل دون إنترنت. هذا الملف يُولَّد من tools/sw.template.js بالأمر: python3 tools/build.py
const SHELL='sahihan-shell-ab1458ee41', DATA='sahihan-data';
const FILES=["index.html", "app.css", "app.js", "files.json", "fflate.js", "manifest.json", "fonts/amiri-Bold.woff2", "fonts/amiri-Regular.woff2", "fonts/arefruqaa-700.woff2", "fonts/honorifics.woff2", "fonts/lateef-400.woff2", "fonts/lateef-700.woff2", "fonts/naskh-400.woff2", "fonts/naskh-700.woff2", "fonts/notosans-400.woff2", "fonts/notosans-700.woff2", "fonts/plex-400.woff2", "fonts/plex-600.woff2", "fonts/plexar-400.woff2", "fonts/plexar-700.woff2", "fonts/scheherazade-400.woff2", "fonts/scheherazade-700.woff2", "icons/apple-touch-icon.png", "icons/favicon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
const CORE=["data/toc.json.gz?v=a7a0974893", "data/g.json.gz?v=b82e4d6837", "data/b.json.gz?v=37a0bd1082", "data/m.json.gz?v=8f609a32a8", "data/qb.json.gz?v=e440c628ea", "data/qm.json.gz?v=ae5b1ee422"]; // الكتب والغريب والفهارس: تُحفظ عند أول فتح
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

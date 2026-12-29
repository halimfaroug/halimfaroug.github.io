// صفحة «رحلات تعليمية» الرئيسية فقط: تعمل دون إنترنت.
// لا تتدخّل في طلبات التطبيقات (لكل تطبيق ملفه الخاص)، ولا تحذف إلا ذاكرتها هي (hub-).
const CACHE='hub-v4',PREFIX='hub-';
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{if(RETIRED){self.skipWaiting();return}e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
// على learning-journeys-sa.vercel.app يُفتح تطبيق «رحلة المهارات» وحده: تُحذف النسخة المحفوظة من هذه الصفحة.
const RETIRED=location.hostname==='learning-journeys-sa.vercel.app';
self.addEventListener('activate',e=>{if(RETIRED){e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PREFIX)).map(k=>caches.delete(k)))).then(()=>self.registration.unregister()));return}e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const ROOT=new URL('./',self.registration.scope).pathname;
const OWN=new Set(FILES.map(f=>new URL(f,self.registration.scope).pathname));
self.addEventListener('fetch',e=>{if(RETIRED)return;const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin!==location.origin||!OWN.has(u.pathname))return; // كل ما عدا ملفات الصفحة الرئيسية يمرّ كما هو
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match(ROOT))));
});

// Нужен, чтобы Nexus ставился как приложение. Всегда берёт свежие файлы из сети,
// а сохранённую копию показывает только когда сети нет.
const CACHE='nexus-v10';
const SHELL=['/','/style.css','/cosmetics.js','/app.js','/v11.js','/v11.css','/extra.js','/v9.js','/v10.js','/v10.css','/v9.css','/extra.css','/voice.js','/plus.js','/plus.css','/icon.svg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!SHELL.includes(u.pathname))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request)));
});

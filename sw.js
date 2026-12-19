const cacheName='shows-mobile-09'
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','index.html','app.js','tracking.js','style.css','manifest.webmanifest','shows-black-512.png','shows-black-192.png','shows-black-180.png'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('shows-mobile-')&&name!==cacheName)await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
    e.respondWith(caches.open(cacheName).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
})

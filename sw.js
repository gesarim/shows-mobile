const build=34
const cacheName='shows-mobile-'+build
const assets=['./','index.html','app.js','portable.js','tracking.js','details.js','sync.js','merge.js','style.css','manifest.webmanifest','shows-black-512.png','shows-black-192.png','shows-black-180.png']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await Promise.all(assets.map(async path=>{
   const url=new URL(path,self.registration.scope)
   url.searchParams.set('build',build)
   const response=await fetch(url,{cache:'no-store'})
   if(!response.ok)throw Error('Missing '+path)
   if(path==='app.js'&&!(await response.clone().text()).includes('const appBuild='+build+'\n'))throw Error('Mismatched app version')
   await cache.put(path,response)
 }))
 await self.skipWaiting()
})()))
self.addEventListener('message',e=>{
 if(e.data==='shows-version')e.ports[0]?.postMessage({build})
})
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('shows-mobile-')&&name!==cacheName)await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
    e.respondWith(caches.open(cacheName).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
})

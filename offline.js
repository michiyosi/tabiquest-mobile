// Only the encrypted shell is available offline. No keys or unlocked art are cached.
const home=new URL('./',self.registration.scope).href
const cacheName='tq-'+self.registration.scope+'-v1'
self.addEventListener('install',ev=>ev.waitUntil((async()=>{
 const r=await fetch(home,{cache:'reload',credentials:'omit',referrerPolicy:'no-referrer'})
 if(!r.ok || !(await r.clone().text()).includes('AES-GCM')) throw Error('Game unavailable')
 const cache=await caches.open(cacheName)
 await cache.put(home,r);await self.skipWaiting()
})()))
self.addEventListener('activate',ev=>ev.waitUntil(clients.claim()))
self.addEventListener('fetch',ev=>{
 const url=new URL(ev.request.url);url.hash=''
 if(ev.request.method!=='GET'||ev.request.mode!=='navigate'||![home,home+'index.html'].includes(url.href))return
 ev.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  const saved=await cache.match(home)
  return saved||fetch(ev.request)
 })())
})

// Cache just the encrypted game at its canonical URL.
const home = new URL('./',self.registration.scope).href
const prefix = 'tq-'+self.registration.scope
const name30 = prefix+'-v30'
const digest = '0f88eb0388544ccf6cf2eddf2312b965e0a7e1d55875a893e5a091b44d770ec9'
self.addEventListener('install', e=>e.waitUntil((async()=>{
 const response = await fetch(home+'?v=30',{cache:'reload',credentials:'omit',referrerPolicy:'no-referrer'})
 if(!response.ok)throw Error('Unavailable')
 const bytes = await response.clone().arrayBuffer()
 const check = [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(n=>n.toString(16).padStart(2,'0')).join('')
 if(check!==digest)throw Error('Game still updating')
 const cache = await caches.open(name30)
 await cache.put(home,response)
 await self.skipWaiting()
})()))
self.addEventListener('activate', e=>e.waitUntil((async()=>{
 await self.clients.claim()
 await caches.delete(prefix+'-v1')
})()))
self.addEventListener('fetch',e=>{
 const url = new URL(e.request.url)
 url.hash=''
 url.search=''
 if(e.request.method!=='GET'||e.request.mode!=='navigate'||![home,home+'index.html'].includes(url.href))return
 e.respondWith((async()=>{
  const cache = await caches.open(name30)
  return (await cache.match(home))||fetch(e.request)
 })())
})

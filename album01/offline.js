const home=new URL('./',self.registration.scope).href,tag='family-'+home+'-01'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const res=await fetch(home+'?v=1',{cache:'reload',credentials:'omit',referrerPolicy:'no-referrer'})
 if(!res.ok)throw Error()
 const bytes=await res.clone().arrayBuffer()
 const checksum=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('')
 const digest=await crypto.subtle.digest('SHA-256',bytes)
 if(checksum(digest)!=='ee83c50a62d296fa6a92050fee5cb7bc5af0b081a73a8f0b12199c6239f1a35d')throw Error('Updating')
 const cache=await caches.open(tag);await cache.put(home,res)
 const saved=await (await cache.match(home)).arrayBuffer()
 if(checksum(await crypto.subtle.digest('SHA-256',saved))!==checksum(digest))throw Error()
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);url.hash='';url.search=''
 if(e.request.method==='GET'&&e.request.mode==='navigate'&&[home,home+'index.html'].includes(url.href)){
 e.respondWith(caches.open(tag).then(c=>c.match(home)).then(r=>r||fetch(e.request)))
 }
})
const store = 'arco-shell-v5'
const base = self.registration.scope
const home = new URL('./', base).href
const files = ['192.png', '512.png', 'app.webmanifest'].map(s=>new URL(s,base).href)
async function remember(cache, url, response) {
 if (!response.ok || response.redirected) return
 if (url===home && !(await response.clone().text()).includes('name="arco-studio"')) return
 await cache.put(url,response)
}
self.addEventListener('install', event=>event.waitUntil((async()=>{
 const cache = await caches.open(store)
 await Promise.all([home,...files].map(async url=>remember(cache,url,await fetch(url,{credentials:'same-origin'}))))
 await self.skipWaiting()
})()))
self.addEventListener('activate', event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('arco-shell-')&&key!==store)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch', event=>{
 const r=event.request, url=r.url
 if(r.method!=='GET'||(url!==home&&!files.includes(url)))return
 event.respondWith((async()=>{
  const cache=await caches.open(store)
  let network
  try {network=await fetch(r)}
  catch {return await cache.match(url) || Response.error()}
  if(network.redirected||network.status===401||network.status===403)await cache.delete(url)
  else try{await remember(cache,url,network.clone())}catch{}
  return network
 })())
})

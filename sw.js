const PREFIX='glowacs3-'+self.registration.scope+'-';
const CACHE=PREFIX+'29';
const ASSETS=['./','./index.html','./team.js?v=auth3','./gym-exercises.js','./exercise-muscles.js?v=language1','./supabase-2.121.0.js','./config.js','./privacy.html','./manifest.webmanifest?v=2','./favicon.ico','./icon-192.png?v=2','./icon-512.png?v=2','./icon-maskable-512.png','./fg-levelup.wav','./fg-kill-player.wav'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||url.pathname.endsWith('/android-auth.html')||url.searchParams.has('auth')||url.searchParams.has('code'))return;
 event.respondWith(fetch(event.request).then(response=>{if(response.ok&&event.request.url.startsWith(self.registration.scope)){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)))}return response}).catch(async()=>await caches.match(event.request)||(event.request.mode==='navigate'?await caches.match('./index.html'):Response.error())));
});

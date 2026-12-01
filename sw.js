const C='zm-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)));
});
// Web Push: shows the announcement as a phone notification, even when the app is closed
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.title||'Zahra Medical',{body:d.body||'',icon:'icon.svg',badge:'icon.svg',dir:'rtl',lang:'ckb',data:{url:d.url||'/'}}));
});
// Notification links are resolved against the app's own folder, so they work on any address (root or sub-folder)
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const path=((e.notification.data&&e.notification.data.url)||'/').replace(/^\//,'');
  const url=new URL(path,self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if(c.url===url&&'focus' in c)return c.focus()}return clients.openWindow(url)}));
});

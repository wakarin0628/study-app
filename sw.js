self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',()=>{});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('./'))});
self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('わか勉強',{body:'新しいメッセージがあります',icon:'icon-192.png',tag:'msg',renotify:true})));

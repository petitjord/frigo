/* Frigo : l'appli s'ouvre sans réseau, ou tout de suite si le réseau est trop lent. */
const C='frigo-2.1.0',POL='frigo-polices',LIB='frigo-firebase-10.14.1',FB='https://www.gstatic.com/firebasejs/10.14.1/';
const SHELL=['./','index.html','manifest.webmanifest','caveat.woff','apple-touch-icon.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>{
  caches.open(LIB).then(c=>Promise.all(['firebase-app.js','firebase-firestore.js'].map(async f=>{if(!await c.match(FB+f))await c.add(FB+f)}))).catch(()=>{});return self.skipWaiting()}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('frigo-')&&x!==C&&x!==LIB&&x!==POL).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const garder=(nom,req,r)=>{if(r&&r.ok){const c=r.clone();caches.open(nom).then(k=>k.put(req,c))}return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(u.href.startsWith(FB))return e.respondWith(caches.match(q.url).then(r=>r||fetch(q).then(n=>garder(LIB,q.url,n))));
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(caches.match(q.url).then(r=>r||fetch(q).then(n=>{if(n&&(n.ok||n.type==='opaque')){const c=n.clone();caches.open(POL).then(k=>k.put(q.url,c))}return n})));
  if(u.origin!==location.origin)return;
  if(q.mode==='navigate'){const net=fetch(q).then(r=>garder(C,'index.html',r));e.waitUntil(net.catch(()=>{}));
    const cache=()=>caches.match('index.html');
    return e.respondWith(Promise.race([net.catch(()=>null),new Promise(ok=>setTimeout(ok,2500,null))]).then(async r=>r||await cache()||net))}
  e.respondWith(caches.match(q).then(r=>r||fetch(q).then(n=>garder(C,q,n))))});

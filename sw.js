const C='migraine-diary-v26';
const SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
async function takeShare(req){try{const f=await req.formData();const c=await caches.open('share-inbox');await Promise.all((await c.keys()).map(k=>c.delete(k)));
  const files=f.getAll('files').filter(x=>x&&x.size);await c.put('./_share/meta',new Response(JSON.stringify({title:f.get('title')||'',text:f.get('text')||'',url:f.get('url')||'',n:files.length,at:Date.now()}),{headers:{'Content-Type':'application/json'}}));
  for(let i=0;i<files.length;i++)await c.put('./_share/f'+i,new Response(files[i],{headers:{'Content-Type':files[i].type||'image/jpeg'}}))}catch(err){}return Response.redirect('./#shared',303)}
self.addEventListener('fetch',e=>{const su=new URL(e.request.url);if(e.request.method==='POST'&&su.origin===location.origin&&su.pathname.endsWith('/share')){e.respondWith(takeShare(e.request));return}if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.hostname.endsWith('open-meteo.com'))return;
  // the app page itself: always try the newest version first, use the saved copy only when offline
  if(e.request.mode==='navigate'||(u.origin===location.origin&&(u.pathname.endsWith('/')||u.pathname.endsWith('index.html')||u.pathname.endsWith('manifest.json')))){
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))));return}
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());return r}).catch(()=>hit);
    return hit||net}))});

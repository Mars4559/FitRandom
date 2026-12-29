const CACHE='randomfit-v2';
const SHARED_CACHE='randomfit-shared-v1';
const SHARED_URL=new URL('./__randomfit_shared_photo',self.location.origin).href;
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];

self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));

self.addEventListener('fetch',e=>{
 if(e.request.method==='POST'){
  e.respondWith((async()=>{
   try{
    const data=await e.request.formData();
    const file=data.get('photos');
    if(file instanceof Blob){
     const cache=await caches.open(SHARED_CACHE);
     await cache.put(SHARED_URL,new Response(file,{
      headers:{
       'Content-Type':file.type||'application/octet-stream',
       'X-Filename':typeof file.name==='string'&&file.name?file.name.replace(/[^\w.-]/g,'_'):'shared-photo'
      }
     }));
     return Response.redirect(new URL('./index.html?shared=1',self.location.origin).href,303);
    }
   }catch(err){console.error('Share target error',err)}
   return Response.redirect(new URL('./index.html',self.location.origin).href,303);
  })());
  return;
 }
 if(e.request.method!=='GET')return;
 e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(r=>{
  let copy=r.clone();
  caches.open(CACHE).then(c=>c.put(e.request,copy));
  return r;
 }).catch(()=>caches.match('./index.html'))));
});

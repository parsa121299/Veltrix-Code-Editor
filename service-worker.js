"use strict";
importScripts("./precache-manifest.js");
const CACHE_NAME="veltrix-offline-v3";
const BASE=new URL("./",self.registration.scope);
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const assets=self.__VELTRIX_PRECACHE||[];
    let failed=0;
    for(let i=0;i<assets.length;i+=24){
      const batch=assets.slice(i,i+24);
      const results=await Promise.allSettled(batch.map(async path=>{
        const url=new URL(path,BASE);
        const response=await fetch(url.href,{cache:"reload"});
        if(!response.ok)throw new Error("Asset unavailable: "+path);
        await cache.put(url.href,response);
      }));
      failed+=results.filter(x=>x.status==="rejected").length;
    }
    await self.skipWaiting();
    const clients=await self.clients.matchAll({includeUncontrolled:true});
    for(const client of clients)client.postMessage({type:"VELTRIX_PRECACHE_DONE",failed,total:assets.length});
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith("veltrix-offline-")&&key!==CACHE_NAME).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin||!url.href.startsWith(BASE.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const cached=await cache.match(request);
    if(cached)return cached;
    try{
      const response=await fetch(request);
      if(response.ok)await cache.put(request,response.clone());
      return response;
    }catch(error){
      if(request.mode==="navigate"){
        const fallback=await cache.match(new URL("index.html",BASE).href);
        if(fallback)return fallback;
      }
      throw error;
    }
  })());
});

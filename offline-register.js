(() => {
  const status=document.getElementById("offlineStatus");
  const label=(text)=>{if(status)status.textContent=text};
  if(!("serviceWorker" in navigator)){label("OFFLINE NOT SUPPORTED");return}
  if(location.protocol!=="https:"&&location.hostname!=="localhost"){label("OFFLINE NEEDS HTTPS");return}
  navigator.serviceWorker.addEventListener("message",event=>{
    if(event.data?.type==="VELTRIX_PRECACHE_DONE"){
      label(event.data.failed===0?"OFFLINE READY":"OFFLINE PARTIAL");
      if(event.data.failed)console.warn("VELTRIX offline cache misses:",event.data.failed,"of",event.data.total);
    }
  });
  navigator.serviceWorker.register("./service-worker.js").then(async registration=>{
    await navigator.serviceWorker.ready;
    if(navigator.serviceWorker.controller)label("OFFLINE READY");
    else label("OFFLINE CACHING · RELOAD");
  }).catch(error=>{label("OFFLINE SETUP FAILED");console.error(error)});
  window.addEventListener("online",()=>label("ONLINE · SYNCING"));
  window.addEventListener("offline",()=>label("OFFLINE MODE"));
})();

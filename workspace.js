(() => {
  "use strict";
  const init=()=>{
    const api=window.VELTRIX;
    if(!api||!api.editor||!window.monaco){window.addEventListener("veltrix:ready",init,{once:true});return}
    if(document.getElementById("vxWorkspaceSave"))return;
    const key="veltrix.workspace.v1",actions=document.querySelector(".top-actions");
    const addButton=(id,label,title,handler)=>{const b=document.createElement("button");b.id=id;b.className="tool-button";b.type="button";b.textContent=label;b.title=title;b.addEventListener("click",handler);actions.append(b)};
    const snapshot=()=>({version:1,activeIndex:api.models.findIndex(f=>f.id===api.active?.id),files:api.models.map(f=>({name:f.name,value:f.model.getValue(),language:f.model.getLanguageId()}))});
    const saveWorkspace=()=>{try{localStorage.setItem(key,JSON.stringify(snapshot()));api.notify("Workspace saved in this browser")}catch{api.notify("Workspace could not be saved: storage unavailable")}};
    const restoreWorkspace=()=>{
      let data;try{const raw=localStorage.getItem(key);if(!raw)return api.notify("No saved workspace found");data=JSON.parse(raw);if(data?.version!==1||!Array.isArray(data.files)||data.files.length>100||data.files.some(f=>typeof f.name!=="string"||typeof f.value!=="string"||f.name.length>255||f.value.length>2000000))throw Error("Invalid workspace")}catch{api.notify("Saved workspace is invalid or unavailable");return}
      for(const file of [...api.models])file.model.dispose();api.models.splice(0);
      let activeId=null;data.files.forEach((file,index)=>{const item=api.createFile(file.name,file.value);item.dirty=false;if(file.language&&monaco.languages.getLanguages().some(language=>language.id===file.language))monaco.editor.setModelLanguage(item.model,file.language);if(index===data.activeIndex)activeId=item.id});
      if(activeId!==null)api.setActive(activeId);api.notify("Workspace restored");
    };
    const closeActive=()=>{const item=api.active;if(!item)return;if(item.dirty&&!confirm("This file has unsaved changes. Close it?"))return;const list=api.models,index=list.findIndex(f=>f.id===item.id);item.model.dispose();list.splice(index,1);if(list.length)api.setActive(list[Math.max(0,index-1)].id);else api.createFile("welcome.py","# Start coding in VELTRIX\n")};
    addButton("vxWorkspaceSave","▣ Workspace","Save all open files in this browser",saveWorkspace);
    addButton("vxWorkspaceRestore","↶ Restore","Restore the last saved workspace",restoreWorkspace);
    addButton("vxCloseFile","× Close","Close active file (Ctrl+W)",closeActive);
    let timer;api.editor.onDidChangeModelContent(()=>{clearTimeout(timer);timer=setTimeout(()=>{try{localStorage.setItem(key,JSON.stringify(snapshot()))}catch{}},700)});
    document.addEventListener("keydown",e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return;if(e.key.toLowerCase()==="w"){e.preventDefault();closeActive()}if(e.shiftKey&&e.key.toLowerCase()==="s"){e.preventDefault();saveWorkspace()}});
    try{if(localStorage.getItem(key))restoreWorkspace()}catch{}
  };
  init();
})();

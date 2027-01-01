(() => {
  "use strict";
  const api = window.VELTRIX;
  if (!api || !api.editor) return;
  const host = document.querySelector(".top-actions");
  if (!host || document.getElementById("vxSettingsButton")) return;
  const languageFor = name => {
    const ext = name.split(".").pop().toLowerCase();
    return ({py:"python",js:"javascript",ts:"typescript",html:"html",css:"css",json:"json",c:"c",h:"c",cpp:"cpp",hpp:"cpp",java:"java",md:"markdown",xml:"xml",sql:"sql",sh:"shell"})[ext] || "plaintext";
  };
  const button = (id,label,title,handler) => {
    const el=document.createElement("button");el.id=id;el.type="button";el.className="tool-button";el.textContent=label;el.title=title;el.addEventListener("click",handler);host.append(el);return el;
  };
  button("vxRenameFile","✎ Rename","Rename the active file (F2)",()=>{
    const item=api.active;if(!item)return;const name=window.prompt("New file name",item.name);
    if(!name||!name.trim()||name.trim()===item.name)return;item.name=name.trim();
    window.monaco.editor.setModelLanguage(item.model,languageFor(item.name));api.setActive(item.id);api.notify("File renamed");
  });
  button("vxDuplicateFile","▣ Duplicate","Duplicate the active file",()=>{
    const item=api.active;if(!item)return;const dot=item.name.lastIndexOf(".");
    const name=dot>0?item.name.slice(0,dot)+".copy"+item.name.slice(dot):item.name+".copy";
    api.createFile(name,item.model.getValue());api.notify("File duplicated");
  });
  const dialog=document.createElement("dialog");dialog.id="vxSettingsDialog";
  dialog.innerHTML=`<form method="dialog" class="vx-settings"><header><div><small>EDITOR PREFERENCES</small><h2>VELTRIX Settings</h2></div><button class="vx-settings-close" aria-label="Close">×</button></header><label>Color theme<select id="vxTheme"><option value="vs-dark">Dark</option><option value="vs">Light</option></select></label><label>Font size <output id="vxFontValue">14px</output><input id="vxFontSize" type="range" min="12" max="24" value="14"></label><label>Tab size<select id="vxTabSize"><option value="2">2 spaces</option><option value="4">4 spaces</option><option value="8">8 spaces</option></select></label><label class="vx-check"><input id="vxWordWrap" type="checkbox" checked> Word wrap</label><label class="vx-check"><input id="vxMinimap" type="checkbox"> Minimap</label><footer><button type="button" id="vxResetSettings">Reset</button><button type="submit" class="primary">Done</button></footer></form>`;
  document.body.append(dialog);
  const style=document.createElement("style");
  style.textContent=`#vxSettingsDialog{width:min(420px,calc(100vw - 28px));border:1px solid #334155;border-radius:16px;padding:0;background:#111827;color:#e5e7eb;box-shadow:0 24px 80px #0009}#vxSettingsDialog::backdrop{background:#020617aa;backdrop-filter:blur(4px)}.vx-settings{padding:22px;display:grid;gap:16px;font:14px system-ui,sans-serif}.vx-settings header,.vx-settings footer{display:flex;align-items:center;justify-content:space-between;gap:10px}.vx-settings h2{margin:4px 0 0;font-size:20px}.vx-settings small{color:#94a3b8;letter-spacing:1.5px}.vx-settings label{display:grid;gap:7px;color:#cbd5e1}.vx-settings output{float:right;color:#fff}.vx-settings select,.vx-settings button{border:1px solid #475569;border-radius:8px;background:#1e293b;color:#f8fafc;padding:9px}.vx-settings input[type=range]{width:100%;accent-color:#60a5fa}.vx-settings .vx-check{display:flex;align-items:center}.vx-settings .vx-check input{accent-color:#60a5fa}.vx-settings footer{justify-content:flex-end}.vx-settings button.primary{background:#2563eb;border-color:#2563eb}.vx-settings-close{font-size:22px}`;
  document.head.append(style);
  const ids=["vxTheme","vxFontSize","vxTabSize","vxWordWrap","vxMinimap"];
  const controls=Object.fromEntries(ids.map(id=>[id,dialog.querySelector("#"+id)]));
  const defaults={theme:"vs-dark",fontSize:14,tabSize:4,wordWrap:true,minimap:false};
  const read=()=>{try{return {...defaults,...JSON.parse(localStorage.getItem("veltrix.preferences.v1")||"{}")};}catch{return {...defaults};}};
  const apply=settings=>{
    window.monaco.editor.setTheme(settings.theme);
    api.editor.updateOptions({fontSize:Number(settings.fontSize),tabSize:Number(settings.tabSize),wordWrap:settings.wordWrap?"on":"off",minimap:{enabled:!!settings.minimap}});
    controls.vxTheme.value=settings.theme;controls.vxFontSize.value=settings.fontSize;controls.vxTabSize.value=String(settings.tabSize);controls.vxWordWrap.checked=!!settings.wordWrap;controls.vxMinimap.checked=!!settings.minimap;dialog.querySelector("#vxFontValue").textContent=settings.fontSize+"px";
  };
  const current=()=>({theme:controls.vxTheme.value,fontSize:Number(controls.vxFontSize.value),tabSize:Number(controls.vxTabSize.value),wordWrap:controls.vxWordWrap.checked,minimap:controls.vxMinimap.checked});
  const persist=()=>{const settings=current();apply(settings);try{localStorage.setItem("veltrix.preferences.v1",JSON.stringify(settings));}catch{}};
  controls.vxFontSize.addEventListener("input",()=>dialog.querySelector("#vxFontValue").textContent=controls.vxFontSize.value+"px");
  button("vxSettingsButton","⚙ Settings","Configure editor appearance and behavior (Ctrl+,)",()=>{apply(read());dialog.showModal();});
  dialog.querySelector("#vxResetSettings").addEventListener("click",()=>{apply(defaults);persist();});
  dialog.querySelector("form").addEventListener("submit",persist);
  apply(read());
  document.addEventListener("keydown",event=>{
    if((event.ctrlKey||event.metaKey)&&event.key===","){event.preventDefault();apply(read());dialog.showModal();}
    if(event.key==="F2"&&!dialog.open&&api.active){event.preventDefault();document.querySelector("#vxRenameFile").click();}
  });
})();
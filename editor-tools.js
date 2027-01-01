(() => {
  "use strict";
  const start=()=>{
    const api=window.VELTRIX;
    if(!api||!api.editor||!window.monaco){window.addEventListener("veltrix:ready",start,{once:true});return}
    if(document.getElementById("vxSettingsButton"))return;
    const host=document.querySelector(".top-actions");
    const themes={
      "vs-dark":{base:"vs-dark",colors:{"editor.background":"#0b1220","editorLineNumber.foreground":"#53627a","editorCursor.foreground":"#a78bfa","editor.selectionBackground":"#49347a88","editor.lineHighlightBackground":"#ffffff08"}},
      "vs":{base:"vs",colors:{"editor.background":"#f7f9fc","editorCursor.foreground":"#6d28d9","editor.selectionBackground":"#c4b5fd88"}},
      "veltrix-midnight":{base:"vs-dark",colors:{"editor.background":"#070b16","editorLineNumber.foreground":"#46516c","editorCursor.foreground":"#22d3ee","editor.selectionBackground":"#164e6388","editor.lineHighlightBackground":"#0e1b2b"}},
      "veltrix-forest":{base:"vs-dark",colors:{"editor.background":"#0b1512","editorLineNumber.foreground":"#557368","editorCursor.foreground":"#86efac","editor.selectionBackground":"#16653488","editor.lineHighlightBackground":"#10251d"}},
      "veltrix-ember":{base:"vs-dark",colors:{"editor.background":"#19100f","editorLineNumber.foreground":"#80635b","editorCursor.foreground":"#fb923c","editor.selectionBackground":"#9a341288","editor.lineHighlightBackground":"#281815"}},
      "veltrix-amoled":{base:"vs-dark",colors:{"editor.background":"#000000","editorLineNumber.foreground":"#555555","editorCursor.foreground":"#c084fc","editor.selectionBackground":"#581c8788","editor.lineHighlightBackground":"#ffffff08"}}
    };
    for(const [id,t] of Object.entries(themes))if(id.startsWith("veltrix-"))monaco.editor.defineTheme(id,{base:t.base,inherit:true,rules:[],colors:t.colors});
    const button=(id,label,title,handler)=>{const el=document.createElement("button");el.id=id;el.type="button";el.className="tool-button";el.textContent=label;el.title=title;el.addEventListener("click",handler);host.append(el);return el};
    button("vxRenameFile","✎ Rename","Rename active file (F2)",()=>{const item=api.active;if(!item)return;const name=prompt("New file name",item.name);if(!name||!name.trim()||name.trim()===item.name)return;item.name=name.trim();monaco.editor.setModelLanguage(item.model,api.languageFromName(item.name));api.setActive(item.id);api.notify("File renamed")});
    button("vxDuplicateFile","▣ Duplicate","Duplicate active file",()=>{const item=api.active;if(!item)return;const dot=item.name.lastIndexOf(".");const name=dot>0?item.name.slice(0,dot)+".copy"+item.name.slice(dot):item.name+".copy";api.createFile(name,item.model.getValue());api.notify("File duplicated")});
    const dialog=document.createElement("dialog");dialog.id="vxSettingsDialog";
    dialog.innerHTML='<form method="dialog" class="vx-settings"><header><div><small>EDITOR PREFERENCES</small><h2>VELTRIX Settings</h2></div><button class="vx-settings-close" aria-label="Close">×</button></header><label>Color theme<select id="vxTheme"><option value="vs-dark">Veltrix Dark</option><option value="veltrix-midnight">Midnight</option><option value="veltrix-forest">Forest</option><option value="veltrix-ember">Ember</option><option value="veltrix-amoled">AMOLED Black</option><option value="vs">Light</option></select></label><label>Font size <output id="vxFontValue">14px</output><input id="vxFontSize" type="range" min="12" max="24" value="14"></label><label>Tab size<select id="vxTabSize"><option value="2">2 spaces</option><option value="4">4 spaces</option><option value="8">8 spaces</option></select></label><label class="vx-check"><input id="vxWordWrap" type="checkbox" checked> Word wrap</label><label class="vx-check"><input id="vxMinimap" type="checkbox"> Minimap</label><footer><button type="button" id="vxResetSettings">Reset</button><button type="submit" class="primary">Done</button></footer></form>';
    document.body.append(dialog);
    const style=document.createElement("style");
    style.textContent='#vxSettingsDialog{width:min(420px,calc(100vw - 28px));border:1px solid #334155;border-radius:16px;padding:0;background:#111827;color:#e5e7eb;box-shadow:0 24px 80px #0009}#vxSettingsDialog::backdrop{background:#020617aa;backdrop-filter:blur(4px)}.vx-settings{padding:22px;display:grid;gap:16px;font:14px system-ui,sans-serif}.vx-settings header,.vx-settings footer{display:flex;align-items:center;justify-content:space-between;gap:10px}.vx-settings h2{margin:4px 0 0;font-size:20px}.vx-settings small{color:#94a3b8;letter-spacing:1.5px}.vx-settings label{display:grid;gap:7px;color:#cbd5e1}.vx-settings output{float:right;color:#fff}.vx-settings select,.vx-settings button{border:1px solid #475569;border-radius:8px;background:#1e293b;color:#f8fafc;padding:9px}.vx-settings input[type=range]{width:100%;accent-color:#60a5fa}.vx-settings .vx-check{display:flex;align-items:center}.vx-settings .vx-check input{accent-color:#60a5fa}.vx-settings footer{justify-content:flex-end}.vx-settings button.primary{background:#2563eb;border-color:#2563eb}.vx-settings-close{font-size:22px}';
    document.head.append(style);
    const ids=["vxTheme","vxFontSize","vxTabSize","vxWordWrap","vxMinimap"],controls=Object.fromEntries(ids.map(id=>[id,dialog.querySelector("#"+id)])),defaults={theme:"vs-dark",fontSize:14,tabSize:4,wordWrap:true,minimap:false};
    const read=()=>{try{return {...defaults,...JSON.parse(localStorage.getItem("veltrix.preferences.v1")||"{}")}}catch{return {...defaults}}};
    const apply=s=>{const theme=themes[s.theme]?s.theme:"vs-dark";monaco.editor.setTheme(theme);api.editor.updateOptions({fontSize:Number(s.fontSize),tabSize:Number(s.tabSize),wordWrap:s.wordWrap?"on":"off",minimap:{enabled:!!s.minimap}});controls.vxTheme.value=theme;controls.vxFontSize.value=s.fontSize;controls.vxTabSize.value=String(s.tabSize);controls.vxWordWrap.checked=!!s.wordWrap;controls.vxMinimap.checked=!!s.minimap;dialog.querySelector("#vxFontValue").textContent=s.fontSize+"px";document.body.classList.toggle("light",theme==="vs")};
    const current=()=>({theme:controls.vxTheme.value,fontSize:Number(controls.vxFontSize.value),tabSize:Number(controls.vxTabSize.value),wordWrap:controls.vxWordWrap.checked,minimap:controls.vxMinimap.checked});
    const persist=()=>{const s=current();apply(s);try{localStorage.setItem("veltrix.preferences.v1",JSON.stringify(s))}catch{}};
    controls.vxFontSize.addEventListener("input",()=>dialog.querySelector("#vxFontValue").textContent=controls.vxFontSize.value+"px");
    button("vxSettingsButton","⚙ Settings","Editor preferences (Ctrl+,)",()=>{apply(read());dialog.showModal()});
    dialog.querySelector("#vxResetSettings").addEventListener("click",()=>{apply(defaults);persist()});
    dialog.querySelector("form").addEventListener("submit",persist);
    apply(read());
    document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key===","){e.preventDefault();apply(read());dialog.showModal()}if(e.key==="F2"&&!dialog.open&&api.active){e.preventDefault();document.querySelector("#vxRenameFile").click()}});
  };
  start();
})();

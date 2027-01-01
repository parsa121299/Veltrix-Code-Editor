(() => {
  const waitForEditor = () => {
    if (!window.VELTRIX || !window.VELTRIX.editor || !window.monaco) { setTimeout(waitForEditor, 250); return; }
    init();
  };
  function init() {
    const api=window.VELTRIX, editor=api.editor, top=document.querySelector(".top-actions");
    if(!top || document.getElementById("vxCommand"))return;
    const addButton=(id,label,title,fn)=>{const b=document.createElement("button");b.id=id;b.className="tool-button";b.textContent=label;b.title=title;b.addEventListener("click",fn);top.append(b);return b;};
    const problems=document.createElement("section");problems.id="vxProblems";problems.className="vx-problems";problems.hidden=true;
    problems.innerHTML='<div class="vx-problem-head"><b>PROBLEMS</b><button type="button" aria-label="Close">×</button></div><div class="vx-problem-list"></div>';
    document.querySelector(".editor-area").append(problems);
    problems.querySelector("button").addEventListener("click",()=>problems.hidden=true);
    const showProblems=()=>{const list=problems.querySelector(".vx-problem-list");list.replaceChildren();const markers=window.monaco.editor.getModelMarkers({});if(!markers.length){const p=document.createElement("p");p.textContent="No problems detected by the TypeScript/JavaScript language service.";list.append(p);}markers.forEach(m=>{const row=document.createElement("button");row.className="vx-problem";row.textContent=(m.severity===8?"Error":"Warning")+" · "+m.message+" — Ln "+m.startLineNumber;row.addEventListener("click",()=>{const model=window.monaco.editor.getModel(m.resource);if(model){editor.setModel(model);editor.setPosition({lineNumber:m.startLineNumber,column:m.startColumn});editor.revealLineInCenter(m.startLineNumber);}});list.append(row);});problems.hidden=false;};
    const palette=document.createElement("div");palette.id="vxPalette";palette.className="vx-overlay";palette.hidden=true;palette.innerHTML='<div class="vx-dialog"><input type="search" placeholder="Type a command or file name…"><div class="vx-options"></div><small>Esc to close · ↑ ↓ to navigate · Enter to run</small></div>';document.body.append(palette);
    const input=palette.querySelector("input"),options=palette.querySelector(".vx-options");
    const commands=[
      ["Format Document",()=>editor.getAction("editor.action.formatDocument")?.run()],
      ["Show Problems",showProblems],
      ["Toggle Minimap",()=>{const o=editor.getOptions();editor.updateOptions({minimap:{enabled:!o.get( window.monaco.editor.EditorOption.minimap).enabled}});}],
      ["New TypeScript File",()=>api.createFile("untitled.ts","const greeting: string = 'Hello, TypeScript';\nconsole.log(greeting);")],
      ["New JavaScript File",()=>api.createFile("untitled.js","console.log('Hello, JavaScript');")],
      ["Close Active Tab",()=>closeActive()],
      ["Save Active File",()=>api.save()]
    ];
    function closeActive(){const item=api.active;if(!item)return;const all=api.models;const idx=all.findIndex(x=>x.id===item.id);item.model.dispose();all.splice(idx,1);if(all.length)api.setActive(all[Math.max(0,idx-1)].id);else api.createFile("welcome.ts","// Start coding…");}
    function renderOptions(q=""){options.replaceChildren();const term=q.toLowerCase();const rows=[...commands.map(([name,run])=>({name,run,type:"command"})),...api.models.map(item=>({name:item.name,run:()=>api.setActive(item.id),type:"file"}))].filter(x=>x.name.toLowerCase().includes(term));rows.forEach((row,i)=>{const b=document.createElement("button");b.className="vx-option";b.textContent=(row.type==="file"?"▤ ":"⌘ ")+row.name;b.addEventListener("click",()=>{palette.hidden=true;row.run();});options.append(b);if(i===0)b.classList.add("selected");});}
    function openPalette(query=""){palette.hidden=false;input.value=query;renderOptions(query);input.focus();}
    input.addEventListener("input",()=>renderOptions(input.value));
    input.addEventListener("keydown",e=>{if(e.key==="Escape"){palette.hidden=true;}if(e.key==="Enter")options.querySelector(".vx-option")?.click();});
    palette.addEventListener("click",e=>{if(e.target===palette)palette.hidden=true;});
    addButton("vxCommand","⌘ Command","Command palette (Ctrl+Shift+P)",()=>openPalette());
    addButton("vxProblemsButton","⚠ Problems","Show editor diagnostics",showProblems);
    addButton("vxFormat","⇥ Format","Format current document",()=>editor.getAction("editor.action.formatDocument")?.run());
    addButton("vxMinimap","▥ Minimap","Toggle minimap",()=>{const key=window.monaco.editor.EditorOption.minimap;editor.updateOptions({minimap:{enabled:!editor.getOptions().get(key).enabled}});});
    const status=document.querySelector(".statusbar");const badge=document.createElement("span");badge.id="vxProblemCount";badge.textContent="0 Problems";status.append(badge);
    const update=()=>{const markers=window.monaco.editor.getModelMarkers({});badge.textContent=markers.length+" Problems";};
    window.monaco.editor.onDidChangeMarkers(update);update();
    document.addEventListener("keydown",e=>{
      if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==="p"){e.preventDefault();openPalette();}
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="p"&&!e.shiftKey){e.preventDefault();openPalette();}
      if(e.key==="Escape"&&!palette.hidden)palette.hidden=true;
    });
    // TypeScript and JavaScript use Monaco's bundled language service for editor diagnostics.
    window.monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({noSemanticValidation:false,noSyntaxValidation:false});
    window.monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({noSemanticValidation:false,noSyntaxValidation:false});
    window.monaco.languages.typescript.typescriptDefaults.setCompilerOptions({target:window.monaco.languages.typescript.ScriptTarget.ES2020,allowNonTsExtensions:true,strict:true});
    api.notify("VELTRIX Pro tools enabled");
  }
  waitForEditor();
})();
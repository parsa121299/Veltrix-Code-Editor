const $=s=>document.querySelector(s);
const editorHost=$("#editor"),tabsHost=$("#tabs"),filesHost=$("#fileList");
let editor=null,models=[],activeId=null,nextId=1;
const welcomeCode="# Welcome to VELTRIX\n# Your lightweight coding workspace.\n\ndef main():\n    print(\"Hello from VELTRIX!\")\n\nif __name__ == \"__main__\":\n    main()\n";
function languageFromName(name){
  const lower=name.toLowerCase();
  if(lower==="makefile"||lower==="gnumakefile")return "makefile";
  const ext=lower.split(".").pop();
  return ({py:"python",js:"javascript",mjs:"javascript",cjs:"javascript",ts:"typescript",tsx:"typescript",jsx:"javascript",html:"html",css:"css",scss:"scss",json:"json",c:"c",h:"c",cc:"cpp",cpp:"cpp",cxx:"cpp",hpp:"cpp",hh:"cpp",hxx:"cpp",java:"java",md:"markdown",xml:"xml",sql:"sql",sh:"shell",bash:"shell",mk:"makefile",cmake:"cmake"})[ext]||"plaintext";
}
function iconForName(name){
  const lower=name.toLowerCase();if(lower==="makefile"||lower==="gnumakefile")return "⚙";
  const ext=lower.split(".").pop();
  return ({cpp:"C++",cc:"C++",cxx:"C++",hpp:"H+",hxx:"H+",h:"H",c:"C",json:"{}",ts:"TS",tsx:"TS",js:"JS",jsx:"JS",py:"Py",html:"5",css:"#",md:"M",cmake:"CM"})[ext]||"▤";
}
function notify(message){const t=$("#toast");t.textContent=message;t.classList.add("show");clearTimeout(notify.timer);notify.timer=setTimeout(()=>t.classList.remove("show"),2200)}
function active(){return models.find(x=>x.id===activeId)}
function createFile(name="untitled.py",value=""){const id=nextId++,language=languageFromName(name);const model=monaco.editor.createModel(value,language);const item={id,name,model,dirty:false};models.push(item);setActive(id);render();return item}
function setActive(id){activeId=id;const item=active();if(!item||!editor)return;editor.setModel(item.model);$("#currentName").textContent=item.name;$("#languageStatus").textContent=item.model.getLanguageId();$("#editorState").textContent=item.dirty?"UNSAVED":"READY";render()}
function closeFile(id){
  const item=models.find(file=>file.id===id);if(!item)return;
  if(item.dirty&&!confirm("This file has unsaved changes. Close it?"))return;
  const index=models.findIndex(file=>file.id===id);
  item.model.dispose();models.splice(index,1);
  if(activeId===id){
    if(models.length)setActive(models[Math.max(0,index-1)].id);
    else createFile("welcome.py",welcomeCode);
  }else render();
}
function render(){
  tabsHost.replaceChildren();filesHost.replaceChildren();
  for(const item of models){
    const tab=document.createElement("div");tab.className="tab"+(item.id===activeId?" active":"");
    tab.setAttribute("role","tab");tab.setAttribute("aria-selected",String(item.id===activeId));
    const icon=document.createElement("span");icon.className="tab-file-icon";icon.textContent=iconForName(item.name);
    const label=document.createElement("span");label.className="tab-label";label.textContent=item.name;
    const close=document.createElement("button");close.type="button";close.className="tab-close";close.textContent="×";
    close.title="Close "+item.name;close.setAttribute("aria-label","Close "+item.name);
    close.addEventListener("click",event=>{event.stopPropagation();closeFile(item.id)});
    tab.append(icon,label,close);
    if(item.dirty){const dirty=document.createElement("span");dirty.className="tab-dirty";dirty.textContent="●";tab.append(dirty)}
    tab.addEventListener("click",()=>setActive(item.id));tabsHost.append(tab);
    const file=document.createElement("button");file.className="file-item"+(item.id===activeId?" active":"");
    const fileIcon=document.createElement("span");fileIcon.className="file-icon";fileIcon.textContent=iconForName(item.name);
    const name=document.createElement("span");name.textContent=item.name;file.append(fileIcon,name);
    file.addEventListener("click",()=>setActive(item.id));filesHost.append(file);
  }
}
function save(){const item=active();if(!item)return;const blob=new Blob([item.model.getValue()],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=item.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);item.dirty=false;$("#editorState").textContent="SAVED";render();notify("File saved to your device")}
function openFiles(files){for(const file of files){const reader=new FileReader();reader.onload=()=>{const item=createFile(file.name,String(reader.result||""));item.dirty=false;render()};reader.onerror=()=>notify("Could not read "+file.name);reader.readAsText(file)}}
function boot(){
  const monacoBase=new URL("./vendor/monaco/min/",document.baseURI).href;
  const workerMain=new URL("./vendor/monaco/min/vs/base/worker/workerMain.js",document.baseURI).href;
  window.MonacoEnvironment={getWorkerUrl:function(){const source="self.MonacoEnvironment = { baseUrl: "+JSON.stringify(monacoBase)+" }; importScripts("+JSON.stringify(workerMain)+");";return URL.createObjectURL(new Blob([source],{type:"text/javascript"}))}};
  require.config({paths:{vs:"./vendor/monaco/min/vs"}});
  require(["vs/editor/editor.main"],()=>{
    editor=monaco.editor.create(editorHost,{value:"",language:"python",theme:"vs-dark",automaticLayout:true,fontSize:14,fontFamily:"Cascadia Code, Consolas, monospace",minimap:{enabled:false},scrollBeyondLastLine:false,roundedSelection:true,padding:{top:16},tabSize:4,wordWrap:"on",smoothScrolling:true,mouseWheelZoom:true,renderWhitespace:"selection",cursorBlinking:"smooth",accessibilitySupport:"auto"});
    editor.onDidChangeModelContent(()=>{const item=active();if(item){item.dirty=true;$("#editorState").textContent="UNSAVED";render()}});
    editor.onDidChangeCursorPosition(e=>$("#cursorStatus").textContent="Ln "+e.position.lineNumber+", Col "+e.position.column);
    createFile("welcome.py",welcomeCode);notify("VELTRIX editor is ready");window.dispatchEvent(new Event("veltrix:ready"));
  },()=>notify("Local editor files are missing. Reconnect and reload to finish offline setup."));
}
$("#newFile").addEventListener("click",()=>{const name=prompt("File name","untitled.py");if(name&&name.trim())createFile(name.trim(),"")});
$("#openFile").addEventListener("click",()=>$("#filePicker").click());
$("#filePicker").addEventListener("change",e=>{openFiles(e.target.files);e.target.value=""});
$("#saveFile").addEventListener("click",save);
const explorerToggle=$("#mobileExplorerToggle"),closeExplorer=$("#closeExplorer"),mobileBackdrop=$("#mobileBackdrop");
function setExplorerOpen(open){document.body.classList.toggle("sidebar-open",open);explorerToggle.setAttribute("aria-expanded",String(open));if(open)closeExplorer.focus();else explorerToggle.focus()}
explorerToggle.addEventListener("click",()=>setExplorerOpen(!document.body.classList.contains("sidebar-open")));
closeExplorer.addEventListener("click",()=>setExplorerOpen(false));mobileBackdrop.addEventListener("click",()=>setExplorerOpen(false));filesHost.addEventListener("click",()=>setExplorerOpen(false));
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&document.body.classList.contains("sidebar-open"))setExplorerOpen(false)});
$("#themeToggle").addEventListener("click",()=>{const light=document.body.classList.toggle("light");if(editor)monaco.editor.setTheme(light?"vs":"vs-dark")});
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();save()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="o"){e.preventDefault();$("#filePicker").click()}});
window.VELTRIX={get editor(){return editor},get models(){return models},get active(){return active()},setActive,createFile,closeFile,save,notify,languageFromName};
boot();

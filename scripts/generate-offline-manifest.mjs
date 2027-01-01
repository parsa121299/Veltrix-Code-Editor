import { readdir, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
const root="site";
const files=["index.html","styles.css","app.js","veltrix-plus.js","workspace.js","cpp-project.js","editor-tools.js","run.js","offline-register.js","service-worker.js","veltrix-icon.svg","manifest.webmanifest"];
async function walk(dir){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    const full=join(dir,entry.name);
    if(entry.isDirectory())await walk(full);
    else files.push(relative(root,full).split(sep).join("/"));
  }
}
await walk(join(root,"vendor/monaco/min/vs"));
const unique=[...new Set(files)].map(path=>"./"+path);
await writeFile(join(root,"precache-manifest.js"),"self.__VELTRIX_PRECACHE = "+JSON.stringify(unique)+";\n");
console.log("Generated offline precache manifest for "+unique.length+" assets.");

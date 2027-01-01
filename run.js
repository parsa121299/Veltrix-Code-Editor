(() => {
  "use strict";
  const start = () => {
    const api = window.VELTRIX;
    if (!api || !api.editor) { window.addEventListener("veltrix:ready", start, { once: true }); return; }
    const button = document.getElementById("runCode");
    const panel = document.getElementById("runPanel");
    const frame = document.getElementById("runFrame");
    const message = document.getElementById("runMessage");
    const close = document.getElementById("closeRun");
    const run = () => {
      const item = api.active;
      if (!item) return;
      const ext = item.name.toLowerCase().split(".").pop();
      let html = "";
      if (ext === "html" || ext === "htm") {
        html = item.model.getValue();
        const css = api.models.filter(f => f.name.toLowerCase().endsWith(".css")).map(f => f.model.getValue()).join("\n");
        const js = api.models.filter(f => /\.(js|mjs|cjs)$/.test(f.name.toLowerCase())).map(f => f.model.getValue()).join("\n");
        if (css) html = html.includes("</head>") ? html.replace("</head>", "<style>" + css + "</style></head>") : "<style>" + css + "</style>" + html;
        if (js) html = html.includes("</body>") ? html.replace("</body>", "<script>" + js.replace(/<\/script/gi, "<\\/script") + "<\/script></body>") : html + "<script>" + js.replace(/<\/script/gi, "<\\/script") + "<\/script>";
        message.textContent = "HTML preview · local browser sandbox";
      } else if (ext === "js" || ext === "mjs" || ext === "cjs") {
        const js = item.model.getValue();
        html = '<!doctype html><meta charset="utf-8"><style>body{font:14px system-ui;background:#0b1220;color:#e5e7eb;padding:16px}pre{white-space:pre-wrap}</style><h3>JavaScript output</h3><pre id="out"></pre><script>const out=document.getElementById("out");const old=console.log;console.log=(...a)=>{out.textContent+=a.join(" ")+"\\n";old(...a)};try{' + js.replace(/<\/script/gi, "<\\/script") + '}catch(e){out.textContent+="ERROR: "+e.message}</script>';
        message.textContent = "JavaScript · isolated iframe";
      } else if (ext === "css") {
        html = '<!doctype html><meta charset="utf-8"><style>body{font:14px system-ui;background:#0b1220;color:#e5e7eb;padding:20px} .sample{padding:18px;border:1px solid #64748b;border-radius:10px;margin-top:14px}</style><h2>CSS Preview</h2><p>Your stylesheet is applied to this sample element.</p><div class="sample">VELTRIX preview element</div><style>' + item.model.getValue() + '</style>';
        message.textContent = "CSS visual preview";
      } else {
        api.notify("Run in browser supports HTML, CSS and JavaScript. C/C++/Python need a local runtime.");
        return;
      }
      panel.hidden = false;
      frame.srcdoc = html;
      if (window.innerWidth < 720) panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    button.addEventListener("click", run);
    close.addEventListener("click", () => { panel.hidden = true; frame.srcdoc = "about:blank"; });
    document.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); }
    });
  };
  start();
})();

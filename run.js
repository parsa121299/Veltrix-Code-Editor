(() => {
  "use strict";

  const start = () => {
    const api = window.VELTRIX;
    if (!api || !api.editor) {
      window.addEventListener("veltrix:ready", start, { once: true });
      return;
    }

    const button = document.getElementById("runCode");
    const panel = document.getElementById("runPanel");
    const frame = document.getElementById("runFrame");
    const message = document.getElementById("runMessage");
    const output = document.getElementById("previewConsole");
    const count = document.getElementById("consoleCount");
    const close = document.getElementById("closeRun");
    const refresh = document.getElementById("runRefresh");
    const clear = document.getElementById("runClear");
    let messageCount = 0;

    const clearConsole = () => {
      messageCount = 0;
      count.textContent = "0 messages";
      output.replaceChildren();
      const empty = document.createElement("p");
      empty.className = "console-empty";
      empty.textContent = "Console cleared.";
      output.append(empty);
    };

    const addConsoleMessage = (level, text) => {
      if (messageCount === 0) output.replaceChildren();
      messageCount += 1;
      count.textContent = messageCount + (messageCount === 1 ? " message" : " messages");
      const row = document.createElement("div");
      row.className = "console-line console-" + level;
      const badge = document.createElement("span");
      badge.className = "console-level";
      badge.textContent = level.toUpperCase();
      const content = document.createElement("span");
      content.className = "console-text";
      content.textContent = text;
      row.append(badge, content);
      output.append(row);
      while (output.children.length > 300) output.firstElementChild.remove();
      output.scrollTop = output.scrollHeight;
    };

    const bridge = `(() => {
      const send = (level, values) => {
        const text = values.map(value => {
          if (value instanceof Error) return value.stack || value.message;
          if (typeof value === "string") return value;
          try { return JSON.stringify(value); } catch { return String(value); }
        }).join(" ");
        parent.postMessage({ channel: "veltrix-preview-console", level, text }, "*");
      };
      ["log", "info", "warn", "error", "debug"].forEach(level => {
        const original = console[level].bind(console);
        console[level] = (...values) => { send(level, values); original(...values); };
      });
      addEventListener("error", event => send("error", [event.message + " (" + (event.filename || "preview") + ":" + event.lineno + ")"]));
      addEventListener("unhandledrejection", event => send("error", ["Unhandled promise rejection:", event.reason]));
      parent.postMessage({ channel: "veltrix-preview-console", level: "info", text: "Preview started." }, "*");
    })();`;

    const safeScript = source => source.replace(/<\/script/gi, "<\\/script");
    const injectBefore = (html, closingTag, addition) => {
      const pattern = new RegExp(closingTag, "i");
      return pattern.test(html) ? html.replace(pattern, addition + closingTag) : html + addition;
    };

    const buildPreview = () => {
      const item = api.active;
      if (!item) return null;
      const ext = item.name.toLowerCase().split(".").pop();
      const cssFiles = api.models.filter(file => file.name.toLowerCase().endsWith(".css"));
      const jsFiles = api.models.filter(file => /\.(js|mjs|cjs)$/.test(file.name.toLowerCase()));

      if (ext === "html" || ext === "htm") {
        let html = item.model.getValue();
        const css = cssFiles.map(file => file.model.getValue()).join("\n");
        const js = jsFiles.map(file => file.model.getValue()).join("\n");
        const bootstrap = "<script>" + bridge + "</script>";
        if (/<head[^>]*>/i.test(html)) {
          html = html.replace(/<head([^>]*)>/i, "<head$1>" + bootstrap);
        } else {
          html = bootstrap + html;
        }
        if (css) html = injectBefore(html, "</head>", "<style>" + css + "</style>");
        if (js) html = injectBefore(html, "</body>", "<script>" + safeScript(js) + "</script>");
        return { html, label: "HTML · linked workspace CSS/JS · sandboxed" };
      }

      if (ext === "js" || ext === "mjs" || ext === "cjs") {
        const js = safeScript(item.model.getValue());
        const html = '<!doctype html><meta charset="utf-8"><style>body{font:14px system-ui;background:#0b1220;color:#e5e7eb;padding:16px}pre{white-space:pre-wrap}</style><h3>JavaScript preview</h3><p>Open the Console panel below for logs and errors.</p><script>' + bridge + '</script><script>' + js + '</script>';
        return { html, label: "JavaScript · sandboxed browser runtime" };
      }

      if (ext === "css") {
        const html = '<!doctype html><meta charset="utf-8"><style>body{font:14px system-ui;background:#0b1220;color:#e5e7eb;padding:20px}.sample{padding:18px;border:1px solid #64748b;border-radius:10px;margin-top:14px}</style><script>' + bridge + '</script><h2>CSS Preview</h2><p>Your stylesheet is applied to this sample element.</p><div class="sample">VELTRIX preview element</div><style>' + item.model.getValue() + '</style>';
        return { html, label: "CSS · visual sample preview" };
      }

      api.notify("Browser preview supports HTML, CSS and JavaScript. Python and C/C++ need a compatible runtime.");
      return null;
    };

    const run = () => {
      const result = buildPreview();
      if (!result) return;
      clearConsole();
      panel.hidden = false;
      message.textContent = result.label;
      frame.srcdoc = result.html;
      if (window.innerWidth < 720) panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };

    window.addEventListener("message", event => {
      if (event.source !== frame.contentWindow || event.data?.channel !== "veltrix-preview-console") return;
      const level = ["log", "info", "warn", "error", "debug"].includes(event.data.level) ? event.data.level : "info";
      addConsoleMessage(level, String(event.data.text ?? ""));
    });

    button.addEventListener("click", run);
    refresh.addEventListener("click", run);
    clear.addEventListener("click", clearConsole);
    close.addEventListener("click", () => {
      panel.hidden = true;
      frame.srcdoc = "about:blank";
      clearConsole();
    });
    document.addEventListener("keydown", event => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        run();
      }
    });
  };

  start();
})();

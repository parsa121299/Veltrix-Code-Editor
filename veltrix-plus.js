(() => {
  const waitForEditor = () => {
    if (!window.VELTRIX || !window.VELTRIX.editor || !window.monaco) {
      window.addEventListener("veltrix:ready", waitForEditor, { once: true });
      return;
    }
    init();
  };

  function init() {
    const api = window.VELTRIX;
    const editor = api.editor;
    const top = document.querySelector(".top-actions");
    if (!top || document.getElementById("vxCommand")) return;

    const problems = document.createElement("section");
    problems.id = "vxProblems";
    problems.className = "vx-problems";
    problems.hidden = true;
    problems.innerHTML = '<div class="vx-problem-head"><b>PROBLEMS</b><button type="button" aria-label="Close">×</button></div><div class="vx-problem-list"></div>';
    document.querySelector(".editor-area").append(problems);
    problems.querySelector("button").addEventListener("click", () => problems.hidden = true);

    const showProblems = () => {
      const list = problems.querySelector(".vx-problem-list");
      list.replaceChildren();
      const markers = window.monaco.editor.getModelMarkers({});
      if (!markers.length) {
        const empty = document.createElement("p");
        empty.textContent = "No problems detected by the enabled language services.";
        list.append(empty);
      }
      markers.forEach(marker => {
        const row = document.createElement("button");
        row.className = "vx-problem";
        const severity = marker.severity === 8 ? "Error" : marker.severity === 4 ? "Warning" : "Info";
        const file = window.monaco.editor.getModel(marker.resource);
        const fileName = file?.uri?.path?.split("/").pop() || "document";
        row.textContent = severity + " · " + fileName + " · " + marker.message + " — Ln " + marker.startLineNumber;
        row.addEventListener("click", () => {
          if (!file) return;
          const target = api.models.find(item => item.model === file);
          if (target) api.setActive(target.id);
          editor.setPosition({ lineNumber: marker.startLineNumber, column: marker.startColumn });
          editor.revealLineInCenter(marker.startLineNumber);
          editor.focus();
        });
        list.append(row);
      });
      problems.hidden = false;
    };

    const palette = document.createElement("div");
    palette.id = "vxPalette";
    palette.className = "vx-overlay";
    palette.hidden = true;
    palette.innerHTML = '<div class="vx-dialog"><input type="search" placeholder="Type a command or file name…"><div class="vx-options"></div><small>Esc to close · ↑ ↓ to navigate · Enter to run</small></div>';
    document.body.append(palette);
    const input = palette.querySelector("input");
    const options = palette.querySelector(".vx-options");
    const commands = [
      ["Format Document", () => editor.getAction("editor.action.formatDocument")?.run()],
      ["Show Problems", showProblems],
      ["Toggle Minimap", () => {
        const key = window.monaco.editor.EditorOption.minimap;
        editor.updateOptions({ minimap: { enabled: !editor.getOptions().get(key).enabled } });
      }],
      ["New Python File", () => api.createFile("main.py", "# Python 3\\n\\ndef main():\\n    print(\\"Hello from VELTRIX!\\")\\n\\nif __name__ == \\"__main__\\":\\n    main()\\n")],\n      ["New HTML File", () => api.createFile("index.html", "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\">\n  <title>VELTRIX App</title>\n</head>\n<body>\n  <h1>Hello, web!</h1>\n</body>\n</html>")],
      ["New JSON File", () => api.createFile("data.json", "{\\n  \\"name\\": \\"VELTRIX\\"\\n}\\n")],\n      ["New Markdown File", () => api.createFile("README.md", "# Project\\n\\nWrite your notes here.\\n")],\n      ["New CSS File", () => api.createFile("styles.css", "body {\n  font-family: system-ui, sans-serif;\n}\n")],
      ["New JavaScript File", () => api.createFile("app.js", "console.log('Hello from VELTRIX');\n")],
      ["New TypeScript File", () => api.createFile("app.ts", "const greeting: string = 'Hello, TypeScript';\nconsole.log(greeting);\n")],
      ["Close Active Tab", closeActive],
      ["Save Active File", () => api.save()]
    ];

    function closeActive() {
      const item = api.active;
      if (!item) return;
      if (item.dirty && !confirm("This file has unsaved changes. Close it?")) return;
      const all = api.models;
      const index = all.findIndex(file => file.id === item.id);
      item.model.dispose();
      all.splice(index, 1);
      if (all.length) api.setActive(all[Math.max(0, index - 1)].id);
      else api.createFile("welcome.html", "<h1>Start coding in VELTRIX</h1>");
    }

    let selectedIndex = 0;
    function renderOptions(query = "") {
      options.replaceChildren();
      const term = query.toLocaleLowerCase();
      const rows = [
        ...commands.map(([name, run]) => ({ name, run, type: "command" })),
        ...api.models.map(item => ({ name: item.name, run: () => api.setActive(item.id), type: "file" }))
      ].filter(row => row.name.toLocaleLowerCase().includes(term));
      selectedIndex = 0;
      rows.forEach((row, index) => {
        const button = document.createElement("button");
        button.className = "vx-option" + (index === selectedIndex ? " selected" : "");
        button.textContent = (row.type === "file" ? "▤ " : "⌘ ") + row.name;
        button.addEventListener("click", () => {
          palette.hidden = true;
          row.run();
        });
        options.append(button);
      });
    }

    function selectOption(direction) {
      const rows = [...options.querySelectorAll(".vx-option")];
      if (!rows.length) return;
      selectedIndex = (selectedIndex + direction + rows.length) % rows.length;
      rows.forEach((row, index) => row.classList.toggle("selected", index === selectedIndex));
      rows[selectedIndex].scrollIntoView({ block: "nearest" });
    }

    function openPalette(query = "") {
      palette.hidden = false;
      input.value = query;
      renderOptions(query);
      input.focus();
      input.select();
    }

    input.addEventListener("input", () => renderOptions(input.value));
    input.addEventListener("keydown", event => {
      if (event.key === "Escape") palette.hidden = true;
      if (event.key === "ArrowDown") { event.preventDefault(); selectOption(1); }
      if (event.key === "ArrowUp") { event.preventDefault(); selectOption(-1); }
      if (event.key === "Enter") options.querySelectorAll(".vx-option")[selectedIndex]?.click();
    });
    palette.addEventListener("click", event => {
      if (event.target === palette) palette.hidden = true;
    });

    const addButton = (id, label, title, handler) => {
      const button = document.createElement("button");
      button.id = id;
      button.type = "button";
      button.className = "tool-button";
      button.textContent = label;
      button.title = title;
      button.addEventListener("click", handler);
      top.append(button);
      return button;
    };

    addButton("vxCommand", "⌘ Command", "Command palette (Ctrl+Shift+P)", () => openPalette());
    addButton("vxProblemsButton", "⚠ Problems", "Show diagnostics from all open files", showProblems);
    addButton("vxFormat", "⇥ Format", "Format current document", () => editor.getAction("editor.action.formatDocument")?.run());
    addButton("vxMinimap", "▥ Minimap", "Toggle minimap", () => {
      const key = window.monaco.editor.EditorOption.minimap;
      editor.updateOptions({ minimap: { enabled: !editor.getOptions().get(key).enabled } });
    });

    const status = document.querySelector(".statusbar");
    const badge = document.createElement("span");
    badge.id = "vxProblemCount";
    badge.textContent = "0 Problems";
    status.append(badge);
    const updateCount = () => {
      const markers = window.monaco.editor.getModelMarkers({});
      const errors = markers.filter(marker => marker.severity === 8).length;
      const warnings = markers.filter(marker => marker.severity === 4).length;
      badge.textContent = errors + " Errors · " + warnings + " Warnings";
    };
    window.monaco.editor.onDidChangeMarkers(updateCount);
    updateCount();

    document.addEventListener("keydown", event => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "p") {
        event.preventDefault();
        openPalette();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "p" && !event.shiftKey) {
        event.preventDefault();
        openPalette();
      }
      if (event.key === "Escape" && !palette.hidden) palette.hidden = true;
    });

    // Python is available as a first-class editing language in Monaco.
    // Monaco provides tokenization and editor basics; full Python IntelliSense/runtime is a separate integration.
    if (!window.__veltrixPythonSnippets) {
      window.__veltrixPythonSnippets = true;
      window.monaco.languages.registerCompletionItemProvider("python", {
        provideCompletionItems(model, position) {
          const word = model.getWordUntilPosition(position);
          const range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: word.startColumn, endColumn: word.endColumn };
          const snippets = [
            ["print", "print(${1:value})", "Print a value"],
            ["def", "def ${1:function_name}(${2}):\\n    ${3:pass}", "Define a function"],
            ["class", "class ${1:ClassName}:\\n    def __init__(self):\\n        ${2:pass}", "Define a class"],
            ["for", "for ${1:item} in ${2:items}:\\n    ${3:pass}", "For loop"],
            ["ifmain", "if __name__ == \"__main__\":\\n    ${1:main()}", "Main module guard"],
            ["with", "with open(${1:'file.txt'}, ${2:'r'}, encoding='utf-8') as ${3:file}:\\n    ${4:content = file.read()}", "Open a file safely"]
          ];
          return { suggestions: snippets.map(([label, insertText, detail]) => ({ label, kind: window.monaco.languages.CompletionItemKind.Snippet, insertText, insertTextRules: window.monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, detail, range })) };
        }
      });
    }

    // Monaco ships browser language services for HTML, CSS, JavaScript and TypeScript.
    window.monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: false,
      noSyntaxValidation: false
    });
    window.monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: false,
      noSyntaxValidation: false
    });
    window.monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
      target: window.monaco.languages.typescript.ScriptTarget.ES2020,
      allowNonTsExtensions: true,
      strict: true,
      jsx: window.monaco.languages.typescript.JsxEmit.React
    });
    window.monaco.languages.html.htmlDefaults.setDiagnosticsOptions({
      validate: true,
      lint: { "html-has-lang": "warning", "img-alt": "warning" }
    });
    window.monaco.languages.css.cssDefaults.setDiagnosticsOptions({
      validate: true,
      lint: { unknownProperties: "warning", duplicateProperties: "warning" }
    });

    api.notify("VELTRIX web tools ready");
  }

  waitForEditor();
})();

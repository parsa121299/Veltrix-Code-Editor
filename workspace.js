(() => {
  "use strict";
  const STORAGE_KEY = "veltrix.workspace.v1";
  const api = window.VELTRIX;
  if (!api || !api.editor) return;

  const actions = document.querySelector(".top-actions");
  if (!actions || document.getElementById("vxWorkspaceSave")) return;

  const addButton = (id, label, title, handler) => {
    const button = document.createElement("button");
    button.id = id;
    button.className = "tool-button";
    button.type = "button";
    button.textContent = label;
    button.title = title;
    button.addEventListener("click", handler);
    actions.append(button);
    return button;
  };

  const snapshot = () => ({
    version: 1,
    activeId: api.active?.id ?? null,
    files: api.models.map(file => ({
      name: file.name,
      value: file.model.getValue(),
      language: file.model.getLanguageId()
    }))
  });

  const saveWorkspace = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot()));
      api.notify("Workspace saved in this browser");
    } catch (error) {
      api.notify("Workspace could not be saved: storage unavailable");
    }
  };

  const restoreWorkspace = () => {
    let data;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return api.notify("No saved workspace found");
      data = JSON.parse(raw);
      if (data?.version !== 1 || !Array.isArray(data.files) ||
          data.files.length > 100 ||
          data.files.some(file => typeof file.name !== "string" ||
            typeof file.value !== "string" || file.name.length > 255)) {
        throw new Error("Invalid workspace format");
      }
    } catch {
      api.notify("Saved workspace is invalid or unavailable");
      return;
    }

    for (const file of [...api.models]) {
      file.model.dispose();
    }
    api.models.splice(0, api.models.length);
    let active = null;
    for (const file of data.files) {
      const item = api.createFile(file.name, file.value);
      item.dirty = false;
      if (file.language && window.monaco.languages.getLanguages()
          .some(language => language.id === file.language)) {
        window.monaco.editor.setModelLanguage(item.model, file.language);
      }
      if (item.id === data.activeId) active = item.id;
    }
    if (active !== null) api.setActive(active);
    api.notify("Workspace restored");
  };

  const closeActive = () => {
    const item = api.active;
    if (!item) return;
    if (item.dirty && !window.confirm("This file has unsaved changes. Close it?")) return;
    const files = api.models;
    const index = files.findIndex(file => file.id === item.id);
    item.model.dispose();
    files.splice(index, 1);
    if (files.length) api.setActive(files[Math.max(0, index - 1)].id);
    else api.createFile("welcome.py", "# Start coding in VELTRIX\\n");
  };

  addButton("vxWorkspaceSave", "▣ Workspace", "Save all open files in this browser", saveWorkspace);
  addButton("vxWorkspaceRestore", "↶ Restore", "Restore the last saved workspace", restoreWorkspace);
  addButton("vxCloseFile", "× Close", "Close the active file (Ctrl+W)", closeActive);

  let timer = null;
  api.editor.onDidChangeModelContent(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot())); }
      catch { /* Manual workspace save remains available. */ }
    }, 700);
  });

  document.addEventListener("keydown", event => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    if (event.key.toLowerCase() === "w") {
      event.preventDefault();
      closeActive();
    }
    if (event.shiftKey && event.key.toLowerCase() === "s") {
      event.preventDefault();
      saveWorkspace();
    }
  });

  // Restore only when the user previously saved a workspace.
  if (localStorage.getItem(STORAGE_KEY)) restoreWorkspace();
})();
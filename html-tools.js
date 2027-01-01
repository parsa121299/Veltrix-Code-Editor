(() => {
  "use strict";
  const waitForEditor = () => {
    const api = window.VELTRIX;
    if (!api || !api.editor || !window.monaco) {
      window.addEventListener("veltrix:ready", waitForEditor, { once: true });
      return;
    }
    if (window.__veltrixHtmlToolsReady) return;
    window.__veltrixHtmlToolsReady = true;
    const editor = api.editor;
    const voidTags = new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"]);
    const htmlModel = model => model && ["html","handlebars","razor"].includes(model.getLanguageId());
    editor.updateOptions({
      autoClosingBrackets: "always",
      autoClosingQuotes: "always",
      autoClosingDelete: "always",
      autoClosingOvertype: "always",
      autoIndent: "full",
      formatOnPaste: true,
      formatOnType: true,
      suggestOnTriggerCharacters: true,
      quickSuggestions: { other: true, comments: false, strings: true },
      acceptSuggestionOnEnter: "on"
    });

    // Close HTML elements as soon as the opening tag is completed.
    editor.onDidType((typed) => {
      if (typed !== ">") return;
      const model = editor.getModel();
      const position = editor.getPosition();
      if (!htmlModel(model) || !position) return;
      const line = model.getLineContent(position.lineNumber);
      const before = line.slice(0, position.column - 1);
      const match = before.match(/<([a-zA-Z][\w:-]*)(?:\s[^<>]*?)?\s*$/);
      if (!match) return;
      const tag = match[1];
      if (voidTags.has(tag.toLowerCase()) || /\/\s*$/.test(before)) return;
      const after = line.slice(position.column - 1);
      if (new RegExp("^\\s*</" + tag + "\\s*>", "i").test(after)) return;
      const closing = "</" + tag + ">";
      editor.executeEdits("veltrix.html.auto-close", [{
        range: new monaco.Range(position.lineNumber, position.column, position.lineNumber, position.column),
        text: closing,
        forceMoveMarkers: true
      }]);
      editor.setPosition(position);
    });

    const snippets = [
      ["!","<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n  <title>${1:Document}</title>\n</head>\n<body>\n  ${0}\n</body>\n</html>","HTML5 document"],
      ["div","<div>${1}</div>","div element"],
      ["main","<main>${1}</main>","main element"],
      ["section","<section>${1}</section>","section element"],
      ["header","<header>${1}</header>","header element"],
      ["footer","<footer>${1}</footer>","footer element"],
      ["nav","<nav>${1}</nav>","navigation element"],
      ["article","<article>${1}</article>","article element"],
      ["p","<p>${1}</p>","paragraph"],
      ["h1","<h1>${1:Heading}</h1>","heading"],
      ["a","<a href=\"${1:#}\">${2:Link text}</a>","link"],
      ["button","<button type=\"${1:button}\">${2:Click me}</button>","button"],
      ["ul","<ul>\n  <li>${1:Item}</li>\n</ul>","unordered list"],
      ["ol","<ol>\n  <li>${1:Item}</li>\n</ol>","ordered list"],
      ["form","<form action=\"${1:#}\" method=\"${2:post}\">\n  ${0}\n</form>","form"],
      ["input","<input type=\"${1:text}\" name=\"${2:name}\" placeholder=\"${3:Enter text}\">","input field"],
      ["img","<img src=\"${1:image.png}\" alt=\"${2:Description}\">","image"],
      ["style","<style>\n  ${0}\n</style>","style block"],
      ["script","<script>\n  ${0}\n</script>","script block"],
      ["linkcss","<link rel=\"stylesheet\" href=\"${1:styles.css}\">","CSS stylesheet link"],
      ["scriptjs","<script src=\"${1:app.js}\" defer></script>","JavaScript file"]
    ];
    monaco.languages.registerCompletionItemProvider("html", {
      triggerCharacters: ["<"," ","/"],
      provideCompletionItems(model, position) {
        const word = model.getWordUntilPosition(position);
        const range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: word.startColumn, endColumn: word.endColumn };
        return { suggestions: snippets.map(([label, insertText, detail]) => ({
          label, kind: monaco.languages.CompletionItemKind.Snippet, insertText,
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          detail: "VELTRIX · " + detail, range
        })) };
      }
    });
    api.notify("HTML tag auto-close and snippets enabled");
  };
  waitForEditor();
})();
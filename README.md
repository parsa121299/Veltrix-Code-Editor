# VELTRIX — Offline Code Workspace

**Your code. Your environment. Your rules.**

VELTRIX is a lightweight browser code workspace powered by the open-source Monaco Editor engine. It is an independent project, not Microsoft's proprietary Visual Studio Code source code.

## Offline mode

The GitHub Pages build downloads the pinned Monaco Editor package during deployment and bundles its complete `min/vs` runtime into the site. No runtime CDN is used.

1. Open VELTRIX once while connected to the internet.
2. Wait for the status bar to show **OFFLINE READY**. The first visit downloads and caches the editor runtime and app files.
3. If the page says **OFFLINE CACHING · RELOAD**, reload once after caching finishes.
4. You can then open the site again without an internet connection. On supported browsers, you can also install it from the browser's app menu.

The first visit still needs a connection so the browser can download the site. Offline support uses a service worker and browser cache; clearing site data or browser storage removes the offline copy. Browser storage limits may vary.

## Features

- Monaco Editor bundled locally, including its AMD loader, language services, workers, and editor assets
- Browser language support for HTML, CSS, JavaScript, TypeScript, JSON, Python, C, C++, Makefiles, CMake, Java, SQL, and Markdown
- HTML/CSS/JavaScript live preview inside a sandboxed iframe
- Preview console that captures JavaScript log, info, warning, error, uncaught exception, and rejected-promise messages
- Multi-file tabs, local file open/save, and browser workspace recovery
- Responsive mobile Explorer with touch-friendly controls
- Locally rendered file glyphs and six editor themes
- Editor settings for font size, tab size, word wrap, and minimap
- Rename, duplicate, close, command palette with keyboard navigation, formatting action, and diagnostics across open models
- C++ starter workspace with Makefile and coordinated VS Code tasks, launch, IntelliSense, and extension recommendations

## Browser preview and execution limits

HTML, CSS, and JavaScript previews run in a sandboxed browser frame. The preview can display browser output and console messages, but it is not a replacement for a full local development server. Python and native C/C++ execution require a compatible runtime outside this static browser page. Browser-based Monaco language support provides editing and diagnostics; it does not install operating-system compilers or Node.js.

## C++ project starter

Use **⚡ C++ Project** to create `main.cpp`, `Makefile`, and coordinated `.vscode/` configuration files. Compiling and debugging still require GCC/MinGW-w64, GNU Make, and GDB on the computer running VS Code. The browser editor itself does not compile native programs. The `.velcode/` folder is Veltrix's renamed configuration folder; VS Code does not automatically read it, so copy its JSON files into `.vscode/` when opening the project directly in VS Code.

## Development

The Pages workflow creates a `site/` deployment folder, downloads Monaco Editor 0.52.2, copies its runtime locally, and generates a precache manifest for every editor asset.

## License

VELTRIX project files are distributed under the MIT License. Monaco Editor is a third-party dependency under its own MIT license; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

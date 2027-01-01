# VELTRIX — Code Workspace

**Your code. Your environment. Your rules.**

VELTRIX is an independent, lightweight browser code workspace powered by the open-source Monaco Editor engine. It is not Microsoft's proprietary Visual Studio Code source code.

## Features

- Multi-file tabs, local file open/save, and browser workspace recovery
- Syntax highlighting for Python, JavaScript, TypeScript, C, C++, Makefiles, CMake, HTML, CSS, JSON, Java, SQL, and more
- Responsive mobile layout with a slide-in Explorer, backdrop, and touch-friendly toolbars
- Locally rendered file-type glyphs; no external icon font or icon CDN
- Six editor themes: Veltrix Dark, Midnight, Forest, Ember, AMOLED Black, and Light
- Editor settings for font size, tab size, word wrap, and minimap
- Rename, duplicate, close, command palette, formatting action, and diagnostics
- C++ starter workspace with a Makefile and coordinated VS Code tasks, launch, IntelliSense, and extension recommendations
- TypeScript core stores and strict CI type-checking

## C++ project starter

Use **⚡ C++ Project** to add starter files to the workspace:

- `main.cpp` — C++17 starter
- `Makefile` — `all`, `run`, and `clean` targets
- `.vscode/tasks.json` — direct g++ build and Make build tasks
- `.vscode/launch.json` — GDB launch configuration
- `.vscode/c_cpp_properties.json` — C/C++ IntelliSense defaults
- `.vscode/extensions.json` — recommended C/C++ and Makefile extensions

VELTRIX is a browser editor, not a compiler. Building and debugging require a local GCC/MinGW-w64 toolchain, GNU Make, and GDB where applicable. Save the generated files into a project folder before opening that folder in desktop VS Code.

## Run

No build step is required for the static browser prototype.

1. Start a local web server in the project folder: `py -m http.server 8000` on Windows, or `python -m http.server 8000` on macOS/Linux.
2. Open `http://localhost:8000` in a modern browser.
3. Keep an internet connection available: Monaco Editor is currently loaded from a CDN. The VELTRIX file glyphs and theme definitions are local.
4. Use **New**, **Open**, or **C++ Project** to start.

## Project structure

```text
VELTRIX/
├── index.html
├── styles.css
├── app.js
├── veltrix-plus.js
├── workspace.js
├── editor-tools.js
├── cpp-project.js
├── .vscode/
│   ├── tasks.json
│   ├── launch.json
│   ├── c_cpp_properties.json
│   └── extensions.json
├── package.json
├── tsconfig.json
├── src/
│   ├── types/
│   └── core/
└── .github/workflows/
```

## Development checks

```bash
npm install
npm run typecheck
```

## License

VELTRIX project files are distributed under the MIT License. Third-party components retain their own licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

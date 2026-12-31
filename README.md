# VELTRIX — Code Workspace

**Your code. Your environment. Your rules.**

VELTRIX is an independent, lightweight code-editor project. This repository now contains the first working web-based editor prototype, built around the open-source **Monaco Editor** engine (the editor component also used by Visual Studio Code).

> VELTRIX does not contain Microsoft's proprietary Visual Studio source code. Monaco Editor is a separate open-source project and is loaded from a CDN; its own license and notices remain applicable.

## Current prototype

- Multi-file tabs and workspace file list
- Open local text/code files
- Save the active file to your device
- Syntax highlighting for Python, JavaScript, TypeScript, C, C++, HTML, CSS, JSON, Java, SQL, and more
- Dark and light editor themes
- Automatic layout and cursor position display
- Keyboard shortcuts: `Ctrl+O` to open and `Ctrl+S` to save
- Responsive layout for smaller screens

## Run

No build step or package installation is required.

1. Open a terminal in the VELTRIX project folder.
2. Start a local web server with `py -m http.server 8000` on Windows, or `python -m http.server 8000` on macOS/Linux.
3. Open `http://localhost:8000` in a modern browser. Do not open the page directly with `file://`; Monaco needs a web-server origin for its workers.
4. Keep an internet connection available so Monaco Editor can load from its CDN.
5. Use **New** or **Open** to start editing.
6. Use **Save** or `Ctrl+S` to download the current file.

## Project structure

```text
VELTRIX/
├── index.html
├── styles.css
├── app.js
├── THIRD_PARTY_NOTICES.md
├── README.md
└── LICENSE
```

## Roadmap

- [x] First editor interface
- [x] Multi-file tabs and local open/save
- [x] Syntax highlighting and theme toggle
- [ ] Persistent workspace and recent files
- [ ] Settings and configurable shortcuts
- [ ] Optional desktop shell
- [ ] Safe, user-controlled run configurations

## License

VELTRIX project files are distributed under the MIT License. See [LICENSE](LICENSE). Third-party components retain their own licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

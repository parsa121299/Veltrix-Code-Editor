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

1. Open `index.html` in a modern browser.
2. Keep an internet connection available so Monaco Editor can load from its CDN.
3. Use **New** or **Open** to start editing.
4. Use **Save** or `Ctrl+S` to download the current file.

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

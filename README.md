# VELTRIX Next — Code Workbench

VELTRIX Next is an independent, offline-first browser workbench inspired by the interaction patterns and layout of Visual Studio Code.

## Architecture

- Monaco Editor is the code-editing engine and is bundled locally during the Pages build.
- TypeScript powers the workbench application.
- HTML and CSS provide the shell, Activity Bar, views, tabs, panels and status bar.
- This is an independent project; it does not copy the complete Visual Studio Code source tree.

## Workbench features

- Activity Bar: Explorer, Search, Source Control, Run and Debug, Extensions, Accounts and Settings.
- Editor tabs, breadcrumbs, file open/save and a multi-file workspace.
- Monaco language editing for TypeScript, JavaScript, HTML, CSS, JSON, Python, C/C++, Markdown and more.
- Command Palette with keyboard navigation.
- Bottom panels: Problems, Output, Debug Console, Terminal task console and Preview.
- Sandboxed HTML/CSS/JavaScript preview.
- Local Monaco assets and service-worker caching for offline use after the first successful load.
- Responsive layout with a landscape-first editing experience on mobile devices.

## Browser limitations

The integrated Terminal is a lightweight browser task console, not a real operating-system shell. Native process execution, compiling C/C++, Python execution, full Git integration and native debugging require a desktop runtime. The Extensions view lists built-in capabilities; a third-party marketplace is not connected in this build.

## Build

```sh
npm install
npm run typecheck
npm run build
```

GitHub Pages downloads Monaco Editor 0.52.2 at build time, compiles TypeScript, and deploys the generated static site. Monaco Editor is distributed under its own MIT license; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

VELTRIX project code is MIT licensed. See [LICENSE](LICENSE).

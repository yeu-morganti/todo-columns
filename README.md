# Foam Columns Extension

Early-stage planning for a VS Code extension that presents Markdown todos as columns.

## Status

- ✅ Requirements charter in `docs/requirements.md`
- ✅ Issue backlog in `docs/issues.md`
- ✅ Extension scaffold with "Open Columns View" placeholder webview
- ✅ React + Vite webview handshake (init + ping/pong)

## Getting Started

1. Install dependencies: `npm install`
2. Build extension + webview assets: `npm run build`
3. Press `F5` in VS Code to launch a development host, then run `Foam Columns: Open Columns View`
4. Use the ping button in the Columns panel to see the round-trip message

## Tooling

- Dev server (webview): `npm run webview:dev`
- Webview build only: `npm run webview:build`
- Extension compile only: `npm run compile`
- Unit tests: `npm test`
- Package VSIX artifact: `npm run package:ci`
- Lint: `npm run lint`
- Format (write): `npm run format`
- Format (check): `npm run format:check`

## Documentation

- [Product Charter & Requirements](docs/requirements.md)
- [Issue backlog](docs/issues.md)

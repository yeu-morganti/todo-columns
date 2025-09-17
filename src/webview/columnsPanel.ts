import * as vscode from 'vscode';

export class ColumnsPanel {
  private static currentPanel: ColumnsPanel | undefined;

  private constructor(private readonly panel: vscode.WebviewPanel) {
    this.panel.onDidDispose(() => this.dispose());
    this.update();
  }

  public static render() {
    const column = vscode.ViewColumn.Beside;

    if (ColumnsPanel.currentPanel) {
      ColumnsPanel.currentPanel.panel.reveal(column);
      ColumnsPanel.currentPanel.update();
      return;
    }

    const panel = vscode.window.createWebviewPanel(
      'foamColumnsView',
      'Columns View',
      { viewColumn: column, preserveFocus: false },
      {
        enableScripts: true,
        retainContextWhenHidden: false,
      },
    );

    ColumnsPanel.currentPanel = new ColumnsPanel(panel);
  }

  private update() {
    this.panel.webview.html = this.getHtml();
  }

  private dispose() {
    ColumnsPanel.currentPanel = undefined;
  }

  private getHtml(): string {
    const csp = [
      "default-src 'none'",
      `style-src ${this.panel.webview.cspSource} 'unsafe-inline'`,
      `img-src ${this.panel.webview.cspSource} https:`,
      "script-src 'none'",
    ].join('; ');

    return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="${csp}" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Foam Columns</title>
    <style>
      :root {
        color-scheme: light dark;
      }
      body {
        font-family: var(--vscode-font-family);
        color: var(--vscode-foreground);
        background: var(--vscode-editor-background);
        margin: 0;
        padding: 32px;
        line-height: 1.5;
      }
      main {
        max-width: 560px;
      }
      h1 {
        font-weight: 600;
        margin-bottom: 16px;
      }
      p {
        margin: 0 0 12px;
      }
      code {
        font-family: var(--vscode-editor-font-family);
      }
    </style>
  </head>
  <body>
    <main>
      <h1>Foam Columns</h1>
      <p>The Columns view scaffold is ready.</p>
      <p>
        Future iterations will render Markdown todos in horizontal columns. For now,
        use the <code>Foam Columns: Open Columns View</code> command to verify
        activation and wiring.
      </p>
    </main>
  </body>
</html>`;
  }
}

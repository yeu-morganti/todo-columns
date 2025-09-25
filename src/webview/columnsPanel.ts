import * as vscode from 'vscode';
import type { FromExtensionMessage, FromWebviewMessage } from '../shared/messages';
import { createNonce } from '../shared/random';
import { getWebviewUri } from './utilities';

const PANEL_VIEW_TYPE = 'foamColumnsView';
const PANEL_TITLE = 'Columns View';

export class ColumnsPanel {
  private static currentPanel: ColumnsPanel | undefined;

  private constructor(
    private readonly panel: vscode.WebviewPanel,
    private readonly context: vscode.ExtensionContext,
  ) {
    this.panel.onDidDispose(() => this.dispose());
    this.panel.webview.onDidReceiveMessage((message: FromWebviewMessage) => {
      this.handleMessage(message);
    });

    this.update();
  }

  public static render(context: vscode.ExtensionContext) {
    const column = vscode.ViewColumn.Beside;

    if (ColumnsPanel.currentPanel) {
      ColumnsPanel.currentPanel.panel.reveal(column);
      ColumnsPanel.currentPanel.update();
      return;
    }

    const panel = vscode.window.createWebviewPanel(
      PANEL_VIEW_TYPE,
      PANEL_TITLE,
      { viewColumn: column, preserveFocus: false },
      {
        enableScripts: true,
        retainContextWhenHidden: false,
        localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, 'media')],
      },
    );

    ColumnsPanel.currentPanel = new ColumnsPanel(panel, context);
  }

  private update() {
    this.panel.webview.html = this.getHtml();
  }

  private postMessage(message: FromExtensionMessage) {
    void this.panel.webview.postMessage(message);
  }

  private handleMessage(message: FromWebviewMessage) {
    switch (message.type) {
      case 'ready': {
        this.postMessage({
          type: 'initialize',
          payload: {
            workspaceName: vscode.workspace.name ?? 'Foam Columns Workspace',
            timestamp: Date.now(),
          },
        });
        break;
      }
      case 'ping': {
        this.postMessage({
          type: 'pong',
          payload: {
            requestId: message.payload.requestId,
            timestamp: Date.now(),
          },
        });
        break;
      }
      default:
        break;
    }
  }

  private dispose() {
    ColumnsPanel.currentPanel = undefined;
  }

  private getHtml(): string {
    const webview = this.panel.webview;
    const nonce = createNonce();
    const scriptUri = getWebviewUri(webview, this.context.extensionUri, [
      'media',
      'assets',
      'main.js',
    ]).toString();
    const styleUri = getWebviewUri(webview, this.context.extensionUri, [
      'media',
      'assets',
      'index.css',
    ]).toString();

    return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'none'; img-src ${webview.cspSource} https:; style-src ${webview.cspSource}; script-src 'nonce-${nonce}';"
    />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Foam Columns</title>
    <link rel="stylesheet" type="text/css" href="${styleUri}" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" nonce="${nonce}" src="${scriptUri}"></script>
  </body>
</html>`;
  }
}

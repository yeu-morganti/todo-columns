import * as vscode from 'vscode';

export function getWebviewUri(
  webview: vscode.Webview,
  extensionUri: vscode.Uri,
  pathList: string[],
): vscode.Uri {
  const resourceUri = vscode.Uri.joinPath(extensionUri, ...pathList);
  return webview.asWebviewUri(resourceUri);
}

export function createNonce(length = 16): string {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let nonce = '';
  for (let i = 0; i < length; i += 1) {
    nonce += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return nonce;
}

import * as vscode from 'vscode';

export function getWebviewUri(
  webview: vscode.Webview,
  extensionUri: vscode.Uri,
  pathList: string[],
): vscode.Uri {
  const resourceUri = vscode.Uri.joinPath(extensionUri, ...pathList);
  return webview.asWebviewUri(resourceUri);
}

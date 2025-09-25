import * as vscode from 'vscode';
import { ColumnsPanel } from './webview/columnsPanel';

export function activate(context: vscode.ExtensionContext) {
  const openColumnsCommand = vscode.commands.registerCommand(
    'foamColumns.openColumnsView',
    () => {
      ColumnsPanel.render(context);
    },
  );

  context.subscriptions.push(openColumnsCommand);
}

export function deactivate() {
  // Nothing to clean up yet; placeholder for future teardown logic.
}

export type FromExtensionMessage =
  | {
      type: 'initialize';
      payload: {
        workspaceName: string;
        timestamp: number;
      };
    }
  | {
      type: 'pong';
      payload: {
        requestId: string;
        timestamp: number;
      };
    };

export type FromWebviewMessage =
  | {
      type: 'ready';
    }
  | {
      type: 'ping';
      payload: {
        requestId: string;
        timestamp: number;
      };
    };

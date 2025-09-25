import type { FromWebviewMessage } from '@shared/messages';

type VsCodeApi<State> = {
  postMessage: (message: FromWebviewMessage) => void;
  getState: () => State | undefined;
  setState: (state: State) => void;
};

declare function acquireVsCodeApi<State>(): VsCodeApi<State>;

let cached: VsCodeApi<unknown> | undefined;

export function getVsCodeApi<State>(): VsCodeApi<State> {
  if (!cached) {
    cached = acquireVsCodeApi<unknown>();
  }

  return cached as VsCodeApi<State>;
}

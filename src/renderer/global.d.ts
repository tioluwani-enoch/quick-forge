import type { ActionExecuteResult, ActionsConfig, AppSettings } from '../preload';

declare global {
  interface Window {
    quickforge: {
      executeAction: (id: string) => Promise<ActionExecuteResult>;
      getConfig: () => Promise<ActionsConfig>;
      getSettings: () => Promise<AppSettings>;
      setSettings: (settings: Partial<AppSettings>) => Promise<void>;
      window: {
        minimize: () => void;
        maximize: () => void;
        close: () => void;
      };
      onSettingsOpen: (callback: () => void) => () => void;
    };
  }
}

export {};

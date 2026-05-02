import { contextBridge, ipcRenderer } from 'electron';

export type ActionExecuteResult = {
  success: boolean;
  result?: unknown;
  error?: string;
};

export type ActionsConfig = {
  version: string;
  actions: Action[];
};

export type Action = {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'command' | 'app' | 'hosts' | 'script';
  requiresAdmin: boolean;
  enabled: boolean;
  config: unknown;
};

export type AppSettings = {
  theme: 'dark' | 'light' | 'system';
  minimizeToTray: boolean;
  startMinimized: boolean;
  alwaysOnTop: boolean;
  showNotifications: boolean;
  showTray: boolean;
  gridColumns: number;
};

const quickforge = {
  executeAction: (id: string): Promise<ActionExecuteResult> => {
    return ipcRenderer.invoke('action:execute', { id });
  },

  getConfig: (): Promise<ActionsConfig> => {
    return ipcRenderer.invoke('config:load');
  },

  getSettings: (): Promise<AppSettings> => {
    return ipcRenderer.invoke('settings:get');
  },

  setSettings: (settings: Partial<AppSettings>): Promise<void> => {
    return ipcRenderer.invoke('settings:set', settings);
  },

  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close: () => ipcRenderer.send('window:close')
  },

  onSettingsOpen: (callback: () => void) => {
    ipcRenderer.on('open-settings', callback);
    return () => {
      ipcRenderer.removeListener('open-settings', callback);
    };
  }
};

contextBridge.exposeInMainWorld('quickforge', quickforge);

declare global {
  interface Window {
    quickforge: typeof quickforge;
  }
}

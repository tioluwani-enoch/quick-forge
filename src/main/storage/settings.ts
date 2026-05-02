import Store from 'electron-store';

const DEFAULT_SETTINGS = {
  theme: 'dark',
  minimizeToTray: false,
  startMinimized: false,
  alwaysOnTop: false,
  showNotifications: true,
  showTray: false,
  gridColumns: 3
};

type AppSettings = typeof DEFAULT_SETTINGS;

const store = new Store();

export function getSettings(): AppSettings {
  return store.get('settings', DEFAULT_SETTINGS) as AppSettings;
}

export async function saveSettings(settings: Partial<typeof DEFAULT_SETTINGS>) {
  const current = getSettings();
  store.set('settings', { ...current, ...settings });
}

import { ipcMain, BrowserWindow } from 'electron';
import type { Logger } from 'electron-log';
import { executeAction } from '../actions/executor';
import { loadActionsConfig } from '../config/loader';
import { getSettings, saveSettings } from '../storage/settings';
import Store from 'electron-store';

const store = new Store();

export function setupIPC(mainWindow: BrowserWindow | null, logger: Logger): void {
  ipcMain.handle('action:execute', async (_event, params: { id: string }) => {
    try {
      logger.info('Executing action', { id: params.id });
      const result = await executeAction(params.id, logger);
      logger.info('Action completed', { id: params.id, success: result.success });
      return result;
    } catch (error) {
      logger.error('Action failed', { id: params.id, error });
      return { success: false, error: String(error) };
    }
  });

  ipcMain.handle('config:load', async () => {
    try {
      const config = loadActionsConfig();
      return config;
    } catch (error) {
      logger.error('Failed to load config', error);
      return { version: '1.0', actions: [] };
    }
  });

  ipcMain.handle('settings:get', async () => {
    return getSettings();
  });

  ipcMain.handle('settings:set', async (_event, settings: Record<string, unknown>) => {
    await saveSettings(settings);
  });

  ipcMain.on('window:minimize', () => {
    mainWindow?.minimize();
  });

  ipcMain.on('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow?.maximize();
    }
  });

  ipcMain.on('window:close', () => {
    mainWindow?.close();
  });

  logger.info('IPC handlers registered');
}
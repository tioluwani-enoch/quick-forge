import { app, BrowserWindow, ipcMain, Menu, Tray, nativeImage } from 'electron';
import path from 'path';
import { setupLogger } from './utils/logger';
import { setupIPC } from './ipc/handlers';
import { loadActionsConfig } from './config/loader';
import Store from 'electron-store';

const logger = setupLogger();
const store = new Store();

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 480,
    height: 640,
    minWidth: 400,
    minHeight: 500,
    frame: false,
    resizable: true,
    transparent: false,
    backgroundColor: '#0D1117',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.mjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    }
  });

  mainWindow.on('ready-to-show', () => {
    if (!store.get('settings.startMinimized', false)) {
      mainWindow?.show();
    }
  });

  mainWindow.on('close', (event) => {
    if (store.get('settings.minimizeToTray', false) && tray) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  logger.info('Window created');
}

function createTray(): void {
  const iconPath = path.join(__dirname, '../../public/icon.png');
  const icon = nativeImage.createFromPath(iconPath);
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon);

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show QuickForge', click: () => mainWindow?.show() },
    { type: 'separator' },
    { label: 'Quit', click: () => {
      tray?.destroy();
      app.quit();
    }}
  ]);

  tray.setToolTip('QuickForge');
  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => mainWindow?.show());
}

function setupMenu(): void {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'File',
      submenu: [
        { label: 'Settings', accelerator: 'CmdOrCtrl+,', click: () => mainWindow?.webContents.send('open-settings') },
        { type: 'separator' },
        { label: 'Quit', accelerator: 'CmdOrCtrl+Q', click: () => app.quit() }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

app.whenReady().then(() => {
  logger.info('App starting');

  try {
    loadActionsConfig();
    createWindow();
    setupIPC(mainWindow, logger);
    setupMenu();

    if (store.get('settings.showTray', false)) {
      createTray();
    }

    logger.info('App ready');
  } catch (error) {
    logger.error('Failed to start app', error);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', error);
  app.quit();
});

process.on('unhandledRejection', (error) => {
  logger.error('Unhandled rejection', error);
});

export { mainWindow, store, logger };

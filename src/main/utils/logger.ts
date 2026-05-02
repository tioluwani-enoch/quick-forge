import log from 'electron-log';
import path from 'path';
import { app } from 'electron';

export function setupLogger() {
  const logPath = path.join(app.getPath('userData'), 'logs');

  log.transports.file.resolvePathFn = () => path.join(logPath, 'main.log');
  log.transports.file.level = 'info';
  log.transports.console.level = 'debug';
  log.transports.file.maxSize = 5 * 1024 * 1024;

  log.info('Logger initialized', { version: app.getVersion() });

  return log;
}
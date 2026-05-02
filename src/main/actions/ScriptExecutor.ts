import { spawn } from 'child_process';
import type { Logger } from 'electron-log';

interface ScriptConfig {
  script: string;
  interpreter: 'powershell' | 'cmd' | 'bash';
  timeout?: number;
}

export function executeScript(config: ScriptConfig, logger: Logger): Promise<string> {
  return new Promise((resolve, reject) => {
    const interpreter = config.interpreter || 'powershell';
    const interpreterPath = interpreter === 'cmd' ? 'cmd.exe' : 'powershell.exe';
    const args = interpreter === 'cmd' ? ['/c', config.script] : ['-NoProfile', '-Command', config.script];

    logger.info('Executing script', { interpreter });

    const process = spawn(interpreterPath, args, { windowsHide: true });

    let stdout = '';
    let stderr = '';

    process.stdout?.on('data', (data) => {
      stdout += data.toString();
    });

    process.stderr?.on('data', (data) => {
      stderr += data.toString();
    });

    process.on('close', (code) => {
      if (code === 0) {
        resolve(stdout.trim());
      } else {
        reject(new Error(stderr.trim() || `Script exited with code ${code}`));
      }
    });

    process.on('error', (error) => {
      reject(error);
    });

    const timeout = config.timeout || 60000;
    setTimeout(() => {
      process.kill();
      reject(new Error('Script timed out'));
    }, timeout);
  });
}
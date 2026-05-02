import { spawn } from 'child_process';
import type { Logger } from 'electron-log';
import { encodePowerShellCommand, expandWindowsEnv, isShellScript, quotePowerShell, resolveExecutablePath } from './windows';

interface AppConfig {
  path: string;
  candidates?: string[];
  arguments?: string[];
  runAsAdmin?: boolean;
  workingDirectory?: string;
  waitForExit?: boolean;
}

export function executeApp(config: AppConfig, logger: Logger): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const executablePath = resolveExecutablePath(config.path, config.candidates);
    const args = (config.arguments || []).map(expandWindowsEnv);
    const workingDirectory = config.workingDirectory ? expandWindowsEnv(config.workingDirectory) : undefined;

    if (config.runAsAdmin) {
      const argumentList = args.map(quotePowerShell).join(', ');
      const wait = config.waitForExit ? ' -Wait' : '';
      const command = `Start-Process -FilePath ${quotePowerShell(executablePath)}${argumentList ? ` -ArgumentList @(${argumentList})` : ''}${workingDirectory ? ` -WorkingDirectory ${quotePowerShell(workingDirectory)}` : ''} -Verb RunAs${wait}`;

      logger.info('Launching app elevated', { path: executablePath, args });

      const process = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encodePowerShellCommand(command)], {
        windowsHide: true
      });

      process.on('error', reject);
      process.on('close', (code) => {
        if (code === 0) {
          resolve({ success: true, elevated: true });
        } else {
          reject(new Error(`Elevation launcher exited with code ${code}`));
        }
      });
      return;
    }

    logger.info('Launching app', { path: executablePath, args });

    const process = spawn(executablePath, args, {
      cwd: workingDirectory,
      detached: !config.waitForExit,
      shell: isShellScript(executablePath),
      windowsHide: true,
      stdio: config.waitForExit ? 'pipe' : 'ignore'
    });

    process.on('error', reject);

    if (config.waitForExit) {
      process.on('close', (code) => {
        if (code === 0) {
          resolve({ success: true });
        } else {
          reject(new Error(`App exited with code ${code}`));
        }
      });
      return;
    }

    process.on('spawn', () => resolve({ success: true }));
    process.unref();
  });
}

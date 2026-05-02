import { spawn } from 'child_process';
import type { Logger } from 'electron-log';
import { encodePowerShellCommand, expandWindowsEnv, quotePowerShell } from './windows';

interface CommandConfig {
  command: string;
  shell?: 'powershell' | 'cmd' | 'bash';
  workingDirectory?: string;
  runAsAdmin?: boolean;
  timeout?: number;
}

export function executeCommand(config: CommandConfig, logger: Logger): Promise<string> {
  return new Promise((resolve, reject) => {
    const shell = config.shell || 'powershell';
    const timeoutMs = config.timeout || 30000;
    const command = expandWindowsEnv(config.command);
    const workingDirectory = config.workingDirectory ? expandWindowsEnv(config.workingDirectory) : undefined;
    const shellPath = shell === 'cmd' ? 'cmd.exe' : shell === 'bash' ? 'bash.exe' : 'powershell.exe';
    const args = buildArgs(shell, command);

    logger.info('Spawning command', { shell, command, elevated: Boolean(config.runAsAdmin) });

    const process = config.runAsAdmin
      ? spawnElevatedCommand(shellPath, args, workingDirectory)
      : spawn(shellPath, args, {
      cwd: workingDirectory,
      windowsHide: true
    });

    let stdout = '';
    let stderr = '';
    let settled = false;
    const timeout = setTimeout(() => {
      if (settled) return;
      settled = true;
      process.kill();
      reject(new Error('Command timed out'));
    }, timeoutMs);

    process.stdout?.on('data', (data) => {
      stdout += data.toString();
    });

    process.stderr?.on('data', (data) => {
      stderr += data.toString();
    });

    process.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (code === 0) {
        resolve(config.runAsAdmin ? 'Elevated command completed' : stdout.trim());
      } else {
        reject(new Error(stderr.trim() || `Command exited with code ${code}`));
      }
    });

    process.on('error', (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      reject(error);
    });
  });
}

function buildArgs(shell: CommandConfig['shell'], command: string): string[] {
  if (shell === 'cmd') {
    return ['/c', command];
  }

  if (shell === 'bash') {
    return ['-lc', command];
  }

  return ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', command];
}

function spawnElevatedCommand(shellPath: string, args: string[], workingDirectory?: string) {
  const argumentList = args.map(quotePowerShell).join(', ');
  const command = [
    `Start-Process -FilePath ${quotePowerShell(shellPath)}`,
    `-ArgumentList @(${argumentList})`,
    workingDirectory ? `-WorkingDirectory ${quotePowerShell(workingDirectory)}` : '',
    '-Verb RunAs',
    '-Wait'
  ].filter(Boolean).join(' ');

  return spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encodePowerShellCommand(command)], {
    windowsHide: true
  });
}

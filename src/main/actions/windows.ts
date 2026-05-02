import { existsSync } from 'fs';
import { delimiter } from 'path';

export function expandWindowsEnv(value: string): string {
  return value.replace(/%([^%]+)%/g, (_match, name: string) => {
    const key = Object.keys(process.env).find((envKey) => envKey.toLowerCase() === name.toLowerCase());
    return key ? process.env[key] || '' : `%${name}%`;
  });
}

export function resolveExecutablePath(pathOrCommand: string, candidates: string[] = []): string {
  const expandedCandidates = [pathOrCommand, ...candidates].map(expandWindowsEnv);

  for (const candidate of expandedCandidates) {
    if (looksLikePath(candidate) && existsSync(candidate)) {
      return candidate;
    }
  }

  if (!looksLikePath(pathOrCommand)) {
    const fromPath = findOnPath(pathOrCommand);
    if (fromPath) {
      return fromPath;
    }
  }

  return expandWindowsEnv(pathOrCommand);
}

export function findOnPath(command: string): string | null {
  const pathExt = (process.env.PATHEXT || '.EXE;.CMD;.BAT;.COM').split(';');
  const names = pathExt.some((ext) => command.toLowerCase().endsWith(ext.toLowerCase()))
    ? [command]
    : pathExt.map((ext) => `${command}${ext.toLowerCase()}`);

  for (const folder of (process.env.PATH || '').split(delimiter)) {
    for (const name of names) {
      const candidate = `${folder}\\${name}`;
      if (existsSync(candidate)) {
        return candidate;
      }
    }
  }

  return null;
}

export function encodePowerShellCommand(command: string): string {
  return Buffer.from(command, 'utf16le').toString('base64');
}

export function quotePowerShell(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

export function isShellScript(pathOrCommand: string): boolean {
  return /\.(cmd|bat)$/i.test(pathOrCommand);
}

function looksLikePath(value: string): boolean {
  return /^[a-z]:\\/i.test(value) || value.includes('\\') || value.includes('/');
}

import { readFileSync, existsSync } from 'fs';
import path from 'path';
import { app } from 'electron';
import type { Action, ActionsConfig } from '../ipc/channels';

const BUNDLED_CONFIG_PATH = path.join(__dirname, '../../config/actions.json');

let cachedConfig: ActionsConfig | null = null;

export function loadActionsConfig(): ActionsConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  const configPaths = [
    BUNDLED_CONFIG_PATH,
    path.join(app.getPath('userData'), 'actions.json')
  ];

  for (const configPath of configPaths) {
    if (existsSync(configPath)) {
      try {
        const content = readFileSync(configPath, 'utf-8');
        cachedConfig = JSON.parse(content) as ActionsConfig;
        return cachedConfig;
      } catch (error) {
        console.error('Failed to load config', configPath, error);
      }
    }
  }

  cachedConfig = { version: '1.0', actions: getDefaultActions() };
  return cachedConfig;
}

export function getDefaultActions(): Action[] {
  return [
    {
      id: 'open-spotify',
      name: 'Spotify',
      description: 'Launch Spotify',
      icon: 'Music',
      type: 'app',
      requiresAdmin: false,
      enabled: true,
      config: {
        path: 'C:\\Users\\%USERNAME%\\AppData\\Roaming\\Spotify\\Spotify.exe'
      }
    },
    {
      id: 'open-notepadpp',
      name: 'Notepad++',
      description: 'Launch Notepad++',
      icon: 'FileText',
      type: 'app',
      requiresAdmin: false,
      enabled: true,
      config: {
        path: 'C:\\Program Files\\Notepad++\\notepad++.exe'
      }
    },
    {
      id: 'open-vscode',
      name: 'VS Code',
      description: 'Launch VS Code',
      icon: 'Code',
      type: 'app',
      requiresAdmin: false,
      enabled: true,
      config: {
        path: 'C:\\Users\\%USERNAME%\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe'
      }
    },
    {
      id: 'flush-dns',
      name: 'Flush DNS',
      description: 'Clear DNS resolver cache',
      icon: 'RefreshCcw',
      type: 'command',
      requiresAdmin: true,
      enabled: true,
      config: {
        command: 'ipconfig /flushdns',
        shell: 'powershell'
      }
    },
    {
      id: 'restart-explorer',
      name: 'Restart Explorer',
      description: 'Restart Windows Explorer',
      icon: 'Folder',
      type: 'command',
      requiresAdmin: true,
      enabled: true,
      config: {
        command: 'Stop-Process -Name explorer -Force; Start-Process explorer',
        shell: 'powershell'
      }
    },
    {
      id: 'clean-temp',
      name: 'Clean Temp',
      description: 'Remove temporary files',
      icon: 'Trash2',
      type: 'command',
      requiresAdmin: true,
      enabled: true,
      config: {
        command: "Remove-Item -Path $env:TEMP\\* -Recurse -Force -ErrorAction SilentlyContinue",
        shell: 'powershell'
      }
    },
    {
      id: 'add-dev-hosts',
      name: 'Add Dev Hosts',
      description: 'Add local.dev host entries',
      icon: 'Plus',
      type: 'hosts',
      requiresAdmin: true,
      enabled: true,
      config: {
        operation: 'add',
        entries: [
          { ip: '127.0.0.1', hostname: 'local.dev', comment: 'Local dev' },
          { ip: '127.0.0.1', hostname: 'api.local.dev', comment: 'API dev' }
        ],
        backup: true
      }
    },
    {
      id: 'remove-dev-hosts',
      name: 'Remove Dev Hosts',
      description: 'Remove local.dev host entries',
      icon: 'Minus',
      type: 'hosts',
      requiresAdmin: true,
      enabled: true,
      config: {
        operation: 'remove',
        entries: [
          { hostname: 'local.dev' },
          { hostname: 'api.local.dev' }
        ]
      }
    },
    {
      id: 'admin-cmd',
      name: 'Admin CMD',
      description: 'Open Command Prompt as admin',
      icon: 'Terminal',
      type: 'app',
      requiresAdmin: true,
      enabled: true,
      config: {
        path: 'C:\\Windows\\System32\\cmd.exe',
        runAsAdmin: true
      }
    },
    {
      id: 'admin-powershell',
      name: 'Admin PowerShell',
      description: 'Open PowerShell as admin',
      icon: 'Terminal',
      type: 'app',
      requiresAdmin: true,
      enabled: true,
      config: {
        path: 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe',
        runAsAdmin: true
      }
    }
  ];
}

export type { Action, ActionsConfig };
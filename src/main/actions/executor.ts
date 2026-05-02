import { loadActionsConfig, Action } from '../config/loader';
import { executeCommand } from './CommandExecutor';
import { executeApp } from './AppExecutor';
import { executeHosts } from './HostsExecutor';
import { executeScript } from './ScriptExecutor';
import type { Logger } from 'electron-log';

const actionsCache = new Map<string, Action>();

export async function executeAction(id: string, logger: Logger): Promise<{ success: boolean; result?: unknown; error?: string }> {
  const action = getAction(id);

  if (!action) {
    return { success: false, error: `Action ${id} not found` };
  }

  if (!action.enabled) {
    return { success: false, error: `Action ${id} is disabled` };
  }

  try {
    let result: unknown;

    switch (action.type) {
      case 'command':
        result = await executeCommand({ ...(action.config as { command: string; shell?: 'powershell' | 'cmd' | 'bash' }), runAsAdmin: action.requiresAdmin }, logger);
        break;
      case 'app':
        result = await executeApp({ ...(action.config as { path: string; arguments?: string[]; runAsAdmin?: boolean }), runAsAdmin: Boolean((action.config as { runAsAdmin?: boolean }).runAsAdmin || action.requiresAdmin) }, logger);
        break;
      case 'hosts':
        result = await executeHosts(action.config as { operation: 'add' | 'remove'; entries: { ip?: string; hostname: string; comment?: string }[]; backup?: boolean }, logger);
        break;
      case 'script':
        result = await executeScript(action.config as { script: string; interpreter: 'powershell' | 'cmd' | 'bash'; timeout?: number }, logger);
        break;
      default:
        return { success: false, error: `Unknown action type: ${action.type}` };
    }

    return { success: true, result };
  } catch (error) {
    logger.error('Action execution failed', { id, error });
    return { success: false, error: String(error) };
  }
}

export function getAction(id: string): Action | undefined {
  if (actionsCache.size === 0) {
    const config = loadActionsConfig();
    for (const action of config.actions) {
      actionsCache.set(action.id, action);
    }
  }
  return actionsCache.get(id);
}

export function reloadActions(): void {
  actionsCache.clear();
  const config = loadActionsConfig();
  for (const action of config.actions) {
    actionsCache.set(action.id, action);
  }
}

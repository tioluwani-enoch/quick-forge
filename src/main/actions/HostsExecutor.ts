import { existsSync } from 'fs';
import type { Logger } from 'electron-log';
import { executeCommand } from './CommandExecutor';
import { quotePowerShell } from './windows';

interface HostsEntry {
  ip?: string;
  hostname: string;
  comment?: string;
}

interface HostsConfig {
  operation: 'add' | 'remove';
  entries: HostsEntry[];
  backup?: boolean;
}

const HOSTS_PATH = 'C:\\Windows\\System32\\drivers\\etc\\hosts';

export async function executeHosts(config: HostsConfig, logger: Logger): Promise<unknown> {
  logger.info('Modifying hosts file', { operation: config.operation });

  if (!existsSync(HOSTS_PATH)) {
    throw new Error('Hosts file not found');
  }

  await executeCommand({
    command: buildHostsScript(config),
    shell: 'powershell',
    runAsAdmin: true,
    timeout: 120000
  }, logger);

  logger.info('Hosts file modification launched', { operation: config.operation });
  return { success: true };
}

function buildHostsScript(config: HostsConfig): string {
  const entries = config.entries.map((entry) => ({
    ip: entry.ip || '127.0.0.1',
    hostname: entry.hostname,
    comment: entry.comment || ''
  }));

  const entriesLiteral = entries
    .map((entry) => `[pscustomobject]@{Ip=${quotePowerShell(entry.ip)}; Hostname=${quotePowerShell(entry.hostname)}; Comment=${quotePowerShell(entry.comment)}}`)
    .join(', ');

  const backup = config.backup
    ? `Copy-Item -LiteralPath ${quotePowerShell(HOSTS_PATH)} -Destination (${quotePowerShell(HOSTS_PATH)} + '.backup') -Force;`
    : '';

  return `
$hostsPath = ${quotePowerShell(HOSTS_PATH)}
$entries = @(${entriesLiteral})
${backup}
$lines = [System.Collections.Generic.List[string]]::new()
if (Test-Path -LiteralPath $hostsPath) {
  foreach ($line in [System.IO.File]::ReadAllLines($hostsPath)) {
    $lines.Add($line)
  }
}
foreach ($entry in $entries) {
  for ($i = $lines.Count - 1; $i -ge 0; $i--) {
    if ($lines[$i] -match ('(^|\\s)' + [regex]::Escape($entry.Hostname) + '(\\s|$)')) {
      $lines.RemoveAt($i)
    }
  }
  if (${quotePowerShell(config.operation)} -eq 'add') {
    $comment = if ($entry.Comment) { " # $($entry.Comment)" } else { '' }
    $lines.Add("$($entry.Ip) $($entry.Hostname)$comment")
  }
}
[System.IO.File]::WriteAllLines($hostsPath, ($lines | Where-Object { $_.Trim() }))
`.trim();
}

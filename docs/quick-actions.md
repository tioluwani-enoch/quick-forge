# QuickForge - Actions Reference

## Overview

QuickForge uses a JSON-based configuration file to define available actions. This document provides detailed information about each action type, configuration options, and examples.

## Actions Configuration File

### Location

- **Default**: `config/actions.json` (bundled with app)
- **User Custom**: `%APPDATA%/QuickForge/actions.json` (loaded at runtime)

### Schema

```json
{
  "version": "1.0",
  "actions": [
    {
      "id": "unique-action-id",
      "name": "Action Display Name",
      "description": "What this action does",
      "icon": "IconName",
      "type": "command|app|hosts|script",
      "requiresAdmin": false,
      "enabled": true,
      "config": { }
    }
  ]
}
```

## Action Types

### 1. Command Actions

Execute PowerShell or CMD commands.

#### Configuration

```json
{
  "type": "command",
  "config": {
    "command": "ipconfig /flushdns",
    "shell": "powershell",
    "workingDirectory": "C:\\Users\\%USERNAME%",
    "timeout": 30000
  }
}
```

#### Options

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| command | string | Yes | The command to execute |
| shell | string | No | Shell to use (`powershell`, `cmd`, `bash`) |
| workingDirectory | string | No | Starting directory for command |
| timeout | number | No | Execution timeout in ms (default: 30000) |
| captureOutput | boolean | No | Capture stdout/stderr (default: true) |

#### Examples

##### Flush DNS Cache

```json
{
  "id": "flush-dns",
  "name": "Flush DNS",
  "description": "Clear DNS resolver cache",
  "icon": "RefreshCcw",
  "type": "command",
  "requiresAdmin": true,
  "config": {
    "command": "ipconfig /flushdns",
    "shell": "powershell"
  }
}
```

##### Restart Windows Explorer

```json
{
  "id": "restart-explorer",
  "name": "Restart Explorer",
  "description": "Restart Windows Explorer process",
  "icon": "Folder",
  "type": "command",
  "requiresAdmin": true,
  "config": {
    "command": "Stop-Process -Name explorer -Force; Start-Process explorer",
    "shell": "powershell"
  }
}
```

##### Clean Temp Files

```json
{
  "id": "clean-temp",
  "name": "Clean Temp",
  "description": "Remove temporary files",
  "icon": "Trash2",
  "type": "command",
  "requiresAdmin": true,
  "config": {
    "command": "Remove-Item -Path $env:TEMP\\* -Recurse -Force -ErrorAction SilentlyContinue",
    "shell": "powershell"
  }
}
```

---

### 2. App Actions

Launch external applications.

#### Configuration

```json
{
  "type": "app",
  "config": {
    "path": "C:\\Program Files\\Spotify\\Spotify.exe",
    "arguments": ["--uri", "spotify:playlist:xyz"],
    "runAsAdmin": false,
    "waitForExit": false,
    "workingDirectory": "C:\\Users\\%USERNAME%"
  }
}
```

#### Options

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| path | string | Yes | Full path to executable |
| arguments | array | No | Command line arguments |
| runAsAdmin | boolean | No | Run with admin privileges |
| waitForExit | boolean | No | Wait for app to exit |
| workingDirectory | string | No | Working directory |
| environment | object | No | Environment variables |

#### Examples

##### Open Spotify

```json
{
  "id": "open-spotify",
  "name": "Open Spotify",
  "description": "Launch Spotify",
  "icon": "Music",
  "type": "app",
  "requiresAdmin": false,
  "config": {
    "path": "C:\\Users\\%USERNAME%\\AppData\\Roaming\\Spotify\\Spotify.exe",
    "arguments": []
  }
}
```

##### Open Notepad++

```json
{
  "id": "open-notepadpp",
  "name": "Open Notepad++",
  "description": "Launch Notepad++ text editor",
  "icon": "FileText",
  "type": "app",
  "requiresAdmin": false,
  "config": {
    "path": "C:\\Program Files\\Notepad++\\notepad++.exe"
  }
}
```

##### Open Admin PowerShell

```json
{
  "id": "open-admin-powershell",
  "name": "Admin PowerShell",
  "description": "Open PowerShell as administrator",
  "icon": "Terminal",
  "type": "app",
  "requiresAdmin": true,
  "config": {
    "path": "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
    "runAsAdmin": true
  }
}
```

---

### 3. Hosts File Actions

Modify the system hosts file.

#### Configuration

```json
{
  "type": "hosts",
  "config": {
    "operation": "add|remove|replace",
    "entries": [
      {
        "ip": "127.0.0.1",
        "hostname": "local.dev",
        "comment": "Local development"
      }
    ]
  },
  "backup": true
}
```

#### Options

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| operation | string | Yes | `add`, `remove`, or `replace` |
| entries | array | Yes | Array of host entries |
| backup | boolean | No | Create backup before modifying |

#### Host Entry Schema

```json
{
  "ip": "192.168.1.100",
  "hostname": "local.dev",
  "comment": "Optional comment"
}
```

#### Examples

##### Add Development Hosts

```json
{
  "id": "add-dev-hosts",
  "name": "Add Dev Hosts",
  "description": "Add local development host entries",
  "icon": "Plus",
  "type": "hosts",
  "requiresAdmin": true,
  "config": {
    "operation": "add",
    "entries": [
      { "ip": "127.0.0.1", "hostname": "local.dev", "comment": "Local dev" },
      { "ip": "127.0.0.1", "hostname": "api.local.dev", "comment": "API dev" },
      { "ip": "127.0.0.1", "hostname": "web.local.dev", "comment": "Web dev" }
    ],
    "backup": true
  }
}
```

##### Remove Development Hosts

```json
{
  "id": "remove-dev-hosts",
  "name": "Remove Dev Hosts",
  "description": "Remove local development host entries",
  "icon": "Minus",
  "type": "hosts",
  "requiresAdmin": true,
  "config": {
    "operation": "remove",
    "entries": [
      { "hostname": "local.dev" },
      { "hostname": "api.local.dev" },
      { "hostname": "web.local.dev" }
    ],
    "backup": true
  }
}
```

---

### 4. Script Actions

Execute multi-line scripts.

#### Configuration

```json
{
  "type": "script",
  "config": {
    "script": "Write-Host 'Hello'; Get-Date",
    "interpreter": "powershell",
    "timeout": 60000
  }
}
```

#### Options

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| script | string | Yes | Script content |
| interpreter | string | Yes | `powershell`, `cmd`, or `bash` |
| timeout | number | No | Execution timeout |
| workingDirectory | string | No | Working directory |

#### Examples

##### System Info

```json
{
  "id": "system-info",
  "name": "System Info",
  "description": "Display system information",
  "icon": "Monitor",
  "type": "script",
  "requiresAdmin": false,
  "config": {
    "script": "Get-ComputerInfo | Select-Object CsName, OsVersion, OsArchitecture, CsProcessors, CsTotalPhysicalMemory",
    "interpreter": "powershell"
  }
}
```

##### Network Status

```json
{
  "id": "network-status",
  "name": "Network Status",
  "description": "Show network adapter status",
  "icon": "Wifi",
  "type": "script",
  "requiresAdmin": false,
  "config": {
    "script": "Get-NetAdapter | Select-Object Name, Status, LinkSpeed | Format-Table -AutoSize",
    "interpreter": "powershell"
  }
}
```

---

## Environment Variables

QuickForge supports environment variable expansion in configuration values.

| Variable | Description |
|----------|-------------|
| `%USERNAME%` | Current Windows username |
| `%APPDATA%` | AppData Roaming path |
| `%LOCALAPPDATA%` | AppData Local path |
| `%USERPROFILE%` | User profile directory |
| `%TEMP%` | Temp directory |
| `%SYSTEMROOT%` | Windows system root |
| `%PROGRAMFILES%` | Program Files path |
| `%PROGRAMFILES(X86)%` | Program Files (x86) path |

---

## Icons

QuickForge uses [Lucide Icons](https://lucide.dev/icons/) for action icons.

| Category | Available Icons |
|----------|---------------|
| System | `Play`, `Pause`, `Stop`, `RotateCcw`, `RotateCw`, `RefreshCcw`, `Trash2`, `Trash` |
| Apps | `Music`, `FileText`, `File`, `Folder`, `Terminal`, `Command` |
| Network | `Wifi`, `Ethernet`, `Globe`, `MapPin`, `Signal` |
| Settings | `Settings`, `Sliders`, `Wrench`, `Cog` |
| General | `Plus`, `Minus`, `Check`, `X`, `AlertTriangle`, `Info` |

---

## Default Actions Configuration

```json
{
  "version": "1.0",
  "actions": [
    {
      "id": "open-spotify",
      "name": "Open Spotify",
      "description": "Launch Spotify application",
      "icon": "Music",
      "type": "app",
      "requiresAdmin": false,
      "config": {
        "path": "C:\\Users\\%USERNAME%\\AppData\\Roaming\\Spotify\\Spotify.exe"
      }
    },
    {
      "id": "open-notepadpp",
      "name": "Notepad++",
      "description": "Launch Notepad++",
      "icon": "FileText",
      "type": "app",
      "requiresAdmin": false,
      "config": {
        "path": "C:\\Program Files\\Notepad++\\notepad++.exe"
      }
    },
    {
      "id": "flush-dns",
      "name": "Flush DNS",
      "description": "Clear DNS resolver cache",
      "icon": "RefreshCcw",
      "type": "command",
      "requiresAdmin": true,
      "config": {
        "command": "ipconfig /flushdns",
        "shell": "powershell"
      }
    },
    {
      "id": "add-dev-hosts",
      "name": "Add Dev Hosts",
      "description": "Add local.dev host entries",
      "icon": "Plus",
      "type": "hosts",
      "requiresAdmin": true,
      "config": {
        "operation": "add",
        "entries": [
          { "ip": "127.0.0.1", "hostname": "local.dev" }
        ],
        "backup": true
      }
    },
    {
      "id": "remove-dev-hosts",
      "name": "Remove Dev Hosts",
      "description": "Remove local.dev host entries",
      "icon": "Minus",
      "type": "hosts",
      "requiresAdmin": true,
      "config": {
        "operation": "remove",
        "entries": [
          { "hostname": "local.dev" }
        ],
        "backup": true
      }
    },
    {
      "id": "restart-explorer",
      "name": "Restart Explorer",
      "description": "Restart Windows Explorer",
      "icon": "RotateCcw",
      "type": "command",
      "requiresAdmin": true,
      "config": {
        "command": "Stop-Process -Name explorer -Force; Start-Process explorer",
        "shell": "powershell"
      }
    },
    {
      "id": "admin-cmd",
      "name": "Admin CMD",
      "description": "Open Command Prompt as admin",
      "icon": "Terminal",
      "type": "app",
      "requiresAdmin": true,
      "config": {
        "path": "C:\\Windows\\System32\\cmd.exe",
        "runAsAdmin": true
      }
    },
    {
      "id": "admin-powershell",
      "name": "Admin PowerShell",
      "description": "Open PowerShell as admin",
      "icon": "Terminal",
      "type": "app",
      "requiresAdmin": true,
      "config": {
        "path": "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
        "runAsAdmin": true
      }
    }
  ]
}
```
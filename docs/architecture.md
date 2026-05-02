# QuickForge - Architecture Documentation

## Project Overview

QuickForge is a desktop utility application designed to execute predefined system actions with a single click. The app provides a clean, big-button interface that allows users to quickly perform common system tasks that typically require administrator privileges, such as editing the hosts file, launching applications, and running system commands.

## App Name

**QuickForge** - The name combines "Quick" (representing speed and simplicity) with "Forge" (representing the ability to create/modify system configurations). It conveys the idea of quickly forging system changes with minimal friction.

## Tech Stack

### Core Technologies

| Layer | Technology | Version |
|-------|-------------|---------|
| Desktop Framework | Electron | ^28.0.0 |
| UI Library | React | ^18.2.0 |
| Build Tool | Vite | ^5.0.0 |
| Language | TypeScript | ^5.3.0 |
| Styling | Tailwind CSS | ^3.4.0 |
| Electron Builder | electron-builder | ^24.9.0 |

### Key Dependencies

- **electron**: Cross-platform desktop application framework
- **react**: Component-based UI library
- **electron-store**: Persistent configuration storage
- **node-powershell**: For executing PowerShell commands with admin privileges
- **electron-log**: Application logging

## Architecture

### Core Principles

1. **Single Responsibility**: Each action is a self-contained module with one purpose
2. **Security First**: Admin actions require explicit user consent via UAC prompt
3. **Configurable**: Actions are defined in a JSON configuration file
4. **Extensible**: New actions can be added without code changes

### System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    QuickForge App                        │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐  │
│  │   React UI   │  │   IPC       │  │  Action Manager │  │
│  │  (Renderer) │◄─┤  Bridge     ├─►│  (Main Process) │  │
│  └─────────────┘  └─────────────┘  └────────┬────────┘  │
│                                            │            │
│  ┌────────────────────────────────────────┴─────────┐  │
│  │              Action Executors                      │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │  │
│  │  │ PowerShell│ │  Apps    │ │    Hosts File    │  │  │
│  │  │ Executor │ │ Launcher │ │    Editor       │  │  │
│  │  └──────────┘ └──────────┘ └──────────────────┘  │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### Process Model

#### Main Process
- Handles system operations requiring elevated privileges
- Manages action execution and configuration
- Controls application lifecycle (window management, tray, etc.)
- Logs application events

#### Renderer Process (React UI)
- Displays the action buttons interface
- Communicates with main process via IPC
- Handles UI state and user interactions

### IPC Communication

| Channel | Direction | Purpose |
|---------|-----------|---------|
| `execute-action` | Renderer → Main | Trigger action execution |
| `action-result` | Main → Renderer | Return action result |
| `get-config` | Renderer → Main | Load action configuration |
| `config-loaded` | Main → Renderer | Send configuration data |
| `admin-auth-required` | Main → Renderer | Request UAC elevation |

## Action System

### Action Types

1. **Command**: Execute PowerShell commands
2. **App**: Launch external applications
3. **Hosts**: Modify system hosts file
4. **Script**: Run custom scripts

### Configuration Schema

```typescript
interface Action {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'command' | 'app' | 'hosts' | 'script';
  requiresAdmin: boolean;
  config: CommandConfig | AppConfig | HostsConfig | ScriptConfig;
}

interface CommandConfig {
  command: string;
  workingDirectory?: string;
}

interface AppConfig {
  path: string;
  arguments?: string[];
}

interface HostsConfig {
  entries: HostsEntry[];
  operation: 'add' | 'remove' | 'replace';
}

interface ScriptConfig {
  script: string;
  interpreter: 'powershell' | 'cmd' | 'bash';
}
```

### Default Actions

| Action | Type | Requires Admin | Description |
|--------|------|----------------|-------------|
| Open Spotify | App | No | Launch Spotify application |
| Open Notepad++ | App | No | Launch Notepad++ |
| Edit Hosts File | Hosts | Yes | Modify system hosts file |
| Flush DNS | Command | Yes | Clear DNS resolver cache |
| Restart Explorer | Command | Yes | Restart Windows Explorer |
| Open Admin CMD | App | Yes | Open administrator command prompt |

## Security Model

### Elevation Handling

1. When an action requiring admin privileges is triggered, the app requests elevation via UAC
2. The action is executed in a new elevated PowerShell process
3. Result is returned to the renderer process

### Security Best Practices

- All admin actions require explicit user confirmation
- No action executes automatically without user interaction
- Detailed logging of all action executions
- Configuration file validation on load
- Path traversal prevention for file-based actions

## File Structure

```
quick-actions/
├── src/
│   ├── main/                 # Electron main process
│   │   ├── index.ts          # Entry point
│   │   ├── ipc.ts           # IPC handlers
│   │   ├── actions/         # Action executors
│   │   ├── config.ts        # Configuration management
│   │   └── logger.ts       # Logging setup
│   ├── renderer/            # React application
│   │   ├── App.tsx         # Root component
│   │   ├── components/     # UI components
│   │   ├── hooks/          # Custom hooks
│   │   └── styles/         # Tailwind styles
│   └── preload/            # Preload scripts
│       └── index.ts        # Context bridge
├── public/                  # Static assets
├── config/                  # Configuration files
│   └── actions.json        # Default actions
├── docs/                   # Documentation
├── electron.vite.config.ts # Vite configuration
├── package.json
└── README.md
```

## Configuration

### User Actions Configuration

User-defined actions are stored in:
- **Windows**: `%APPDATA%/QuickForge/actions.json`
- **macOS**: `~/Library/Application Support/QuickForge/actions.json`

### Application Settings

Settings stored in:
- **Windows**: `%APPDATA%/QuickForge/config.json`
- **macOS**: `~/Library/Application Support/QuickForge/config.json`

## Logging

### Log Levels

- **error**: Critical errors and exceptions
- **warn**: Potential issues and deprecations
- **info**: Action executions and system events
- **debug**: Detailed debug information

### Log Locations

- **Windows**: `%APPDATA%/QuickForge/logs/`
- **macOS**: `~/Library/Logs/QuickForge/`

## Future Considerations

### Planned Features

1. **Custom Action Creator**: UI for creating custom actions
2. **Action Categories**: Organize actions into groups
3. **Keyboard Shortcuts**: Global hotkey support
4. **System Tray**: Background operation with tray icon
5. **Action History**: Track executed actions
6. **Import/Export**: Share action configurations

### Extensibility

- Plugin system for custom action types
- Theme support with custom CSS
- Action templates repository
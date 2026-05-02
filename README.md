# QuickForge

A powerful desktop utility application designed for speed and simplicity. Execute predefined system actions with a single click through an intuitive big-button interface. Perfect for developers and power users who need quick access to system tasks that typically require multiple steps or elevated privileges.

## Why QuickForge?

Every developer knows the frustration of repetitive system tasks. Need to flush your DNS? Open Notepad++? Add a local development host? These simple actions often require navigating through multiple menus or opening terminal windows with administrator privileges.

**QuickForge** changes that. With one click, you can execute any predefined action directly from a clean, visual interface. No more command-line navigation, no more UAC prompts without context—just tap and go.

---

## Features

### Core Features

| Feature | Description |
|---------|------------|
| **One-Click Execution** | Large, easy-to-tap buttons for instant action execution |
| **Administrator Support** | Seamless UAC elevation for privileged operations |
| **Customizable Actions** | Add your own actions via simple JSON configuration |
| **Hosts File Editor** | One-click add/remove development host entries |
| **App Launcher** | Quick launch your most-used applications |
| **System Maintenance** | Built-in tools for common maintenance tasks |

### Default Actions Included

| Action | Category | Admin Required | Description |
|--------|---------|-------------|----------------|
| Open Spotify | Apps | No | Launch Spotify |
| Notepad++ | Apps | No | Launch Notepad++ text editor |
| VS Code | Apps | No | Launch Visual Studio Code |
| Flush DNS | System | Yes | Clear DNS resolver cache |
| Restart Explorer | System | Yes | Restart Windows Explorer |
| Clean Temp | System | Yes | Remove temporary files |
| Add Dev Hosts | Hosts | Yes | Add local.dev entries |
| Remove Dev Hosts | Hosts | Yes | Remove local.dev entries |
| Admin CMD | Terminal | Yes | Open Command Prompt as admin |
| Admin PowerShell | Terminal | Yes | Open PowerShell as admin |

---

## Installation

### Prerequisites

Before installing QuickForge, ensure your system meets these requirements:

| Requirement | Minimum | Recommended |
|-------------|---------|-------------|
| Operating System | Windows 10 | Windows 11 |
| Node.js | 18.x LTS | 20.x LTS |
| RAM | 4 GB | 8 GB |
| Disk Space | 200 MB | 500 MB |

### Quick Install

```bash
# Clone the repository
git clone https://github.com/tioluwani-enoch/quick-forge.git
cd quickforge

# Install dependencies
npm install

# Start development mode
npm run dev
```

### Production Build

```bash
# Build the application
npm run build

# Package for Windows
npm run package:win
```

The executable will be located at:
- Windows: `dist/win-unpacked/QuickForge.exe`
- macOS: `dist/mac/QuickForge.app`

---

## Quick Start

### First Launch

On first launch, you'll see the main action grid:

```
┌───────────────────────────────────────────────────┐
│  QuickForge                           _ □ X │
├───────────────────────────────────────────────────┤
│                                               │
│   ┌─────────┐  ┌─────────┐  ┌─────────┐       │
│   │  🎵    │  │  📝    │  │  💻    │       │
│   │ Spotify │  │Notepad++│  │VS Code │       │
│   └─────────┘  └─────────┘  └─────────┘       │
│                                               │
│   ┌─────────┐  ┌─────────┐  ┌─────────┐       │
│   │🔄 Flush │  │♻️Restart│  │🧹Clean │       │
│   │   DNS  │  │Explorer│  │  Temp  │       │
│   └─────────┘  └─────────┘  └─────────┘       │
│                                               │
│   ┌─────────┐  ┌─────────┐  ┌─────────┐       │
│   │➕Add   │  │➖Remove │  │💻Admin │       │
│   │Hosts  │  │Hosts  │  │  CMD  │       │
│   └─────────┘  └─────────┘  └─────────┘       │
│                                               │
├───────────────────────────────────────────────────┤
│ Ready                              Admin: ✓    │
└───────────────────────────────────────────────────┘
```

### Executing an Action

1. **Click the action button** - The button will show a loading state
2. **For admin actions** - A confirmation dialog appears
3. **Confirm** - The action executes
4. **Success/Error** - Visual feedback shows the result

---

## Configuration

### Configuration File Location

| Config Type | Path |
|-------------|------|
| Bundled (default) | `config/actions.json` |
| User custom | `%APPDATA%/QuickForge/actions.json` |

The user configuration merges with the bundled configuration, allowing you to add custom actions without modifying the application code.

### Creating Custom Actions

Add your own actions by editing the user configuration file:

```json
{
  "version": "1.0",
  "actions": [
    {
      "id": "open-github",
      "name": "GitHub",
      "description": "Open GitHub in browser",
      "icon": "Github",
      "type": "command",
      "requiresAdmin": false,
      "config": {
        "command": "start https://github.com",
        "shell": "cmd"
      }
    },
    {
      "id": "open-project-folder",
      "name": " Project",
      "description": "Open project in VS Code",
      "icon": "Folder",
      "type": "app",
      "requiresAdmin": false,
      "config": {
        "path": "C:\\Users\\{username}\\Projects\\myproject",
        "arguments": ["--folder-uri"]
      }
    }
  ]
}
```

### Action Types Reference

| Type | Use Case | Example |
|------|----------|----------|
| `command` | Run shell commands | Flush DNS, restart services |
| `app` | Launch applications | Open Spotify, launch scripts |
| `hosts` | Modify hosts file | Add/remove host entries |
| `script` | Run custom scripts | PowerShell, CMD, or Bash scripts |

---

## Action Type Examples

### Command Actions

**Flush DNS Cache:**
```json
{
  "id": "flush-dns",
  "name": "Flush DNS",
  "type": "command",
  "requiresAdmin": true,
  "config": {
    "command": "ipconfig /flushdns",
    "shell": "powershell"
  }
}
```

**Restart Explorer:**
```json
{
  "id": "restart-explorer",
  "name": "Restart Explorer",
  "type": "command",
  "requiresAdmin": true,
  "config": {
    "command": "Stop-Process -Name explorer -Force; Start-Process explorer",
    "shell": "powershell"
  }
}
```

### App Actions

**Open Application:**
```json
{
  "id": "open-spotify",
  "name": "Spotify",
  "type": "app",
  "requiresAdmin": false,
  "config": {
    "path": "C:\\Users\\%USERNAME%\\AppData\\Roaming\\Spotify\\Spotify.exe"
  }
}
```

**Run as Administrator:**
```json
{
  "id": "admin-cmd",
  "name": "Admin CMD",
  "type": "app",
  "requiresAdmin": true,
  "config": {
    "path": "C:\\Windows\\System32\\cmd.exe",
    "runAsAdmin": true
  }
}
```

### Hosts File Actions

**Add Host Entries:**
```json
{
  "id": "add-dev-hosts",
  "name": "Add Dev Hosts",
  "type": "hosts",
  "requiresAdmin": true,
  "config": {
    "operation": "add",
    "entries": [
      { "ip": "127.0.0.1", "hostname": "local.dev" },
      { "ip": "127.0.0.1", "hostname": "api.local.dev" },
      { "ip": "127.0.0.1", "hostname": "app.local.dev" }
    ],
    "backup": true
  }
}
```

**Remove Host Entries:**
```json
{
  "id": "remove-dev-hosts",
  "name": "Remove Dev Hosts",
  "type": "hosts",
  "requiresAdmin": true,
  "config": {
    "operation": "remove",
    "entries": [
      { "hostname": "local.dev" },
      { "hostname": "api.local.dev" },
      { "hostname": "app.local.dev" }
    ]
  }
}
```

### Script Actions

**System Information:**
```json
{
  "id": "system-info",
  "name": "System Info",
  "type": "script",
  "requiresAdmin": false,
  "config": {
    "script": "Get-ComputerInfo | Select-Object CsName, OsVersion, OsArchitecture | Format-Table",
    "interpreter": "powershell"
  }
}
```

---

## Tech Stack

### Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| Electron | ^28.0.0 | Cross-platform desktop framework |
| React | ^18.2.0 | Component-based UI library |
| TypeScript | ^5.3.0 | Type-safe development |
| Vite | ^5.0.0 | Fast build tool |
| Tailwind CSS | ^3.4.0 | Utility-first styling |

### Development Tools

| Tool | Purpose |
|------|---------|
| electron-builder | Application packaging |
| electron-log | Application logging |
| electron-store | Configuration persistence |
| Vitest | Testing framework |

---

## Architecture Overview

### Process Model

QuickForge uses a two-process architecture:

1. **Main Process** (Node.js)
   - Window management
   - Action execution
   - File system operations
   - Security/elevation handling

2. **Renderer Process** (Chromium + React)
   - User interface
   - User interactions
   - State management

```
┌─────────────────────────────────────────────────┐
│                  MAIN PROCESS                   │
│  ┌─────────────────────────────────────────┐  │
│  │ - Window management                     │  │
│  │ - Action executors (command/app/hosts)  │  │
│  │ - Security (UAC elevation)           │  │
│  │ - Configuration loading               │  │
│  │ - Logging                           │  │
│  └─────────────────────────────────────────┘  │
│                      ▲                        │
│                      �� IPC                   │
│                      ▼                        │
│  ┌─────────────────────────────────────────┐  │
│  │             RENDERER PROCESS            │  │
│  │ - React UI components                │  │
│  │ - Action button grid                │  │
│  │ - User interaction handling        │  │
│  │ - Visual feedback                 │  │
│  └─────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

---

## Security

### Security Features

| Feature | Implementation |
|---------|----------------|
| **Context Isolation** | Enabled - prevents prototype pollution |
| **Node Integration** | Disabled in renderer |
| **User Consent** | UAC prompt for admin actions |
| **Input Sanitization** | All inputs validated and sanitized |
| **Logging** | All actions logged for audit |

### Best Practices

- No automatic execution without user consent
- All admin actions require UAC elevation
- Configuration validated before loading
- No sensitive data stored in plain text

---

## Troubleshooting

### Common Issues

#### App Won't Start

```bash
# Check Node.js version
node --version  # Should be 18.x or higher

# Rebuild native modules
npm run rebuild

# Clear and reinstall
rm -rf node_modules
npm install
```

#### Actions Not Executing

```bash
# Check configuration validity
# Ensure actions.json is valid JSON

# Check file paths exist
# Verify paths in configuration are correct
```

#### Admin Actions Failing

```bash
# Check UAC is enabled
# Run as standard user first, then elevate

# Check antivirus not blocking
# Temporarily disable antivirus for testing
```

---

## Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

### Development Workflow

```bash
# Fork the repository
# Create a feature branch
git checkout -b feature/your-feature

# Make changes and commit
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/your-feature
```

---

## Documentation

For detailed documentation, see the `docs/` folder:

| Document | Description |
|----------|-------------|
| [docs/architecture.md](docs/architecture.md) | Technical architecture |
| [docs/system-design.md](docs/system-design.md) | System design details |
| [docs/design-decisions.md](docs/design-decisions.md) | Design rationale |
| [docs/workflow.md](docs/workflow.md) | Workflows & processes |
| [docs/quick-actions.md](docs/quick-actions.md) | Action reference |
| [docs/development.md](docs/development.md) | Development guide |

---

## License

MIT License - See [LICENSE](LICENSE) for details.

---

## Acknowledgments

- [Electron](https://www.electronjs.org/) - Desktop application framework
- [React](https://react.dev/) - UI library
- [Lucide Icons](https://lucide.dev/) - Icon library
- [Tailwind CSS](https://tailwindcss.com/) - Styling framework
# QuickForge - System Design Document

## Document Overview

This document provides an in-depth exploration of QuickForge's system design, encompassing UI/UX architecture, component hierarchies, data flow patterns, and the interplay between system modules. The objective is to equip contributors and maintainers with a thorough understanding of how the application functions at every layer.

---

## 1. Design Philosophy

### 1.1 Core Principles

QuickForge's design is guided by the following foundational principles:

| Principle | Description | Implementation |
|-----------|-------------|----------------|
| **Simplicity First** | Every interaction should be intuitive and require minimal cognitive load | Large buttons, minimal navigation, immediate feedback |
| **Security by Default** | Elevated operations must always require explicit user consent | UAC elevation, confirmation dialogs, action logging |
| **Extensibility** | New actions should integrate without modifying core code | JSON-based configuration, modular executors |
| **Resilience** | Failures should be contained and communicated clearly | Error boundaries, graceful degradation, detailed logging |
| **Performance** | Actions should execute with minimal perceived latency | Async execution, caching, preload scripts |

### 1.2 Design Goals

1. **User Experience Goals**
   - First action should be executable within 3 seconds of app launch
   - Visual feedback for all interactions within 100ms
   - Zero ambiguous states - user should always know the app's current state

2. **Technical Goals**
   - Startup time under 2 seconds on average hardware
   - Memory footprint under 150MB during idle
   - Action execution latency under 500ms for non-elevated commands

---

## 2. User Interface Design

### 2.1 Layout Structure

#### Window Model

QuickForge employs a single-window model with modal overlays for secondary interactions.

```
┌──────────────────────────────────────────────────────────────────┐
│  [Custom Title Bar]                              [─] [□] [×]      │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │                    ACTION GRID                              │ │
│  │                                                           │ │
│  │   ┌──────────┐   ┌──────────┐   ┌──────────┐              │ │
│  │   │  ACTION  │   │  ACTION  │   │  ACTION  │              │ │
│  │   │   BTN    │   │   BTN    │   │   BTN    │              │ │
│  │   └──────────┘   └──────────┘   └──────────┘              │ │
│  │                                                           │ │
│  │   ┌──────────┐   ┌──────────┐   ┌──────────┐              │ │
│  │   │  ACTION  │   │  ACTION  │   │  ACTION  │              │ │
│  │   │   BTN    │   │   BTN    │   │   BTN    │              │ │
│  │   └──────────┘   └──────────┘   └──────────┘              │ │
│  │                                                           │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  Status Bar: [Status Message]              [Admin: ✓/✗]     │ │
│  └──────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────┘
```

#### Window Specifications

| Property | Value | Rationale |
|----------|-------|-----------|
| Default Size | 480x640px | Fits action grid, accommodates most displays |
| Minimum Size | 400x500px | Ensures usability on small screens |
| Resizable | Yes | Allows user customization |
| Frame | Frameless with custom title bar | Consistent cross-platform look |
| Always on Top | Optional (toggle in settings) | Quick access during other work |
| Minimize to Tray | Optional | Background operation |

### 2.2 Visual Design

#### Color Palette

```
┌─────────────────────────────────────────────────────────────────┐
│                    COLOR SYSTEM                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  PRIMARY COLORS                                                  │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │  Background Dark   #0D1117   │ Primary Accent   #58A6FF    │ │
│  │  Background Light  #161B22  │ Secondary      #8B949E      │ │
│  │  Surface           #21262D   │ Muted          #484F58      │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  SEMANTIC COLORS                                                │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │  Success          #3FB950   │ Error          #F85149      │ │
│  │  Warning          #D29922   │ Info           #58A6FF     │ │
│  │  Admin Badge      #F0883E   │ Disabled       #21262D     │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  BUTTON VARIANTS                                                │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │  Default         #238636   │ Hover          #2EA043      │ │
│  │  Default Alt     #238636    │ Hover Alt      #3FB950       │ │
│  │  Admin           #DA3633    │ Admin Hover    #F85149       │ │
│  │  Outline        transparent│ Border         #30363D       │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

#### Typography

| Element | Font | Size | Weight | Line Height |
|---------|------|------|--------|-------------|
| App Title | Inter | 14px | 600 | 1.2 |
| Action Name | Inter | 16px | 600 | 1.3 |
| Action Description | Inter | 12px | 400 | 1.4 |
| Status Text | Inter | 11px | 400 | 1.3 |
| Button Text | Inter | 14px | 500 | 1.0 |

#### Spacing System

QuickForge uses a 4px baseline grid:

```
SPACING SCALE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
4px    │ ██   │ Base unit - button padding
8px    │ ██   │ Component gap - icon margin
12px   │ ██   │ Button internal padding
16px   │ ██   │ Section margins
24px   │ ██   │ Grid gap
32px   │ ██   │ Major section spacing
48px   │ ██   │ Page padding
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

#### Visual Effects

| Effect | Properties | Usage |
|--------|------------|--------|
| Button Shadow | `0 2px 4px rgba(0,0,0,0.3)` | Action buttons |
| Hover Glow | `0 0 0 2px #58A6FF` | Focus indication |
| Active Press | `transform: scale(0.98)` | Button click feedback |
| Loading Spinner | Rotating circle, 1s linear | During action execution |
| Success Pulse | `animation: pulse 0.3s ease-out` | Successful action completion |
| Error Shake | `animation: shake 0.4s ease-in-out` | Action failure |

### 2.3 Component Architecture

#### Component Hierarchy

```
src/renderer/
├── App.tsx                          # Root application component
│   ├── TitleBar.tsx                # Custom window title bar
│   │   ├── AppIcon.tsx             # App logo display
│   │   ├── TitleText.tsx           # App name
│   │   └── WindowControls.tsx       # Min/Max/Close buttons
│   │
│   ├── ActionGrid.tsx              # Main action button container
│   │   ├── ActionCategory.tsx     # Optional category grouping
│   │   │   ├── CategoryHeader.tsx # Category label
│   │   │   └── ActionButton.tsx    # Individual action button
│   │   │       ├── ActionIcon.tsx  # Dynamic icon based on action
│   │   │       ├── ActionLabel.tsx # Action name
│   │   │       ├── ActionBadge.tsx  # Admin required indicator
│   │   │       └── LoadingOverlay.tsx # Execution state
│   │   │
│   │   └── EmptyState.tsx          # No actions configured view
│   │
│   ├── StatusBar.tsx               # Bottom status display
│   │   ├── StatusMessage.tsx      # Current status text
│   │   ├── AdminIndicator.tsx     # Admin privilege status
│   │   └── VersionIndicator.tsx   # App version
│   │
│   └── Modals/                     # Modal dialogs
│       ├── ConfirmDialog.tsx         # Action confirmation
│       ├── ErrorDialog.tsx         # Error display
│       ├── SettingsDialog.tsx     # App settings
│       └── ActionEditorDialog.tsx # Custom action creation
│
├── Hooks/                         # Custom React hooks
│   ├── useActions.ts              # Action loading and management
│   ├── useActionExecution.ts     # Action execution handling
│   ├── useSettings.ts            # App settings management
│   ├── useAdminStatus.ts         # Admin privilege detection
│   └── useIPC.ts                  # IPC communication wrapper
│
├── Context/                       # React context providers
│   ├── ActionContext.tsx           # Global action state
│   ├── SettingsContext.tsx       # Settings state
│   └── IPCContext.tsx             # IPC connection state
│
└── Styles/                        # Styling utilities
    ├── tokens.css                 # CSS custom properties
    ├── components.css           # Component-specific styles
    └── animations.css            # Animation keyframes
```

#### Component Specifications

##### ActionButton

```
┌────────────────────────────────────────────┐
│  Component: ActionButton                  │
├────────────────────────────────────────────┤
│  Dimensions                             │
│  ┌──────────────────────────────────────┐ │
│  │  Width:      120px (fixed)           │ │
│  │  Height:     100px (fixed)           │ │
│  │  Min-width:  100px                    │ │
│  │  Max-width:  140px                   │ │
│  └──────────────────────────────────────┘ │
│                                           │
│  Internal Structure                     │
│  ┌──────────────────────────────────────┐ │
│  │  Icon:  32x32px, centered, 8px top    │ │
│  │  Label: 14px, centered, 8px below     │ │
│  │  Admin: 12px badge, top-right corner  │ │
│  └──────────────────────────────────────┘ │
│                                           │
│  States                                 │
│  ┌──────────────────────────────────────┐ │
│  │  Default:    bg-primary, text-white   │ │
│  │  Hover:     bg-primary-hover, glow   │ │
│  │  Active:    scale(0.98)              │ │
│  │  Disabled:  bg-muted, opacity 0.5    │ │
│  │  Loading:   spinner overlay          │ │
│  │  Success:   pulse animation          │ │
│  │  Error:     shake animation          │ │
│  └──────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

##### TitleBar

```
┌────────────────────────────────────────────┐
│  Component: TitleBar                     │
├────────────────────────────────────────────┤
│  Dimensions                             │
│  ┌──────────────────────────────────────┐ │
│  │  Height: 32px                        │ │
│  │  Drag region: full width except btns │ │
│  └─────────────────────────────��─��──────┘ │
│                                           │
│  Left Section                            │
│  ┌──────────────────────────────────────┐ │
│  │  AppIcon: 16x16px, 8px margin        │ │
│  │  Title: "QuickForge", 12px, 600-weight│ │
│  └──────────────────────────────────────┘ │
│                                           │
│  Right Section (Window Controls)         │
│  ┌──────────────────────────────────────┐ │
│  │  Button size: 32x32px                │ │
│  │  Icons: 12px, centered                │ │
│  │  Order: Minimize, Maximize, Close     │ │
│  │  Close hover: #F85149               │ │
│  └──────────────────────────────────────┘ │
└────────────────────────────────────────────┘
```

### 2.4 Responsive Behavior

#### Grid Responsiveness

| Window Width | Columns | Button Size |
|--------------|---------|-------------|
| < 420px | 2 | 100px |
| 420-540px | 3 | 120px |
| 540-680px | 4 | 140px |
| > 680px | 5 | 140px |

#### Breakpoint Behavior

```
RESPIVE BREAKPOINTS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
<400px    │ Compact mode                        │
│         │ - 2 columns                        │
│         │ - Reduced padding                 │
│         │ - No descriptions                 │
──────────┼─────────────────────────────────────
400-800px │ Normal mode (default)             │
│         │ - 3-4 columns                     │
│         │ - Full padding                   │
│         │ - Descriptions visible           │
──────────┼─────────────────────────────────────
>800px    │ Expanded mode                     │
│         │ - 4-5 columns                     │
│         │ - Larger buttons                  │
│         │ - Category groupings             │
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## 3. Data Flow & Processing

### 3.1 Data Flow Architecture

#### High-Level Data Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         DATA FLOW DIAGRAM                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│    ┌─────────────┐     ┌─────────────┐     ┌─────────────────────┐  │
│    │   CONFIG    │     │   RENDERER  │     │      MAIN PROCESS   │  │
│    │   FILES     │     │   (React)   │     │    (Electron)       │  │
│    └──────┬──────┘     └──────┬──────┘     └──────────┬────────┘  │
│           │                   │                       │            │
│           │ 1. Load           │ 2. Display            │            │
│           ├──────────────────►│◄───────────────────────┤            │
│           │                   │                       │            │
│           │                   │ 3. User Click         │            │
│           │                   ├────────────────────────►│            │
│           │                   │                       │            │
│           │                   │ 4. Show Progress      │  5. Execute│
│           │                   │◄────────────────────────┤ Action    │
│           │                   │                       │            │
│           │                   │ 6. Result/Error      │            │
│           │                   │◄──────────────────────┤            │
│           │                   │                       │            │
│           │ 7. Update        │                       │            │
│           ├─────────────────►│                       │            │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 3.2 Key Data Stores

#### Configuration Store (actions.json)

```typescript
interface ActionsConfiguration {
  version: string;
  metadata?: {
    created: string;
    modified: string;
    author?: string;
  };
  settings?: {
    defaultAdminMode?: boolean;
    showNotifications?: boolean;
  };
  actions: Action[];
}
```

#### Runtime State

```typescript
interface ApplicationState {
  actions: Map<string, Action>;
  executionState: Map<string, ActionExecutionState>;
  adminStatus: AdminStatus;
  settings: AppSettings;
  uiState: UIState;
}

interface ActionExecutionState {
  status: 'idle' | 'executing' | 'success' | 'error';
  progress?: number;
  startTime?: number;
  endTime?: number;
  result?: ActionResult;
  error?: ActionError;
}
```

#### Settings Store

```typescript
interface AppSettings {
  theme: 'dark' | 'light' | 'system';
  minimizeToTray: boolean;
  startMinimized: boolean;
  alwaysOnTop: boolean;
  showNotifications: boolean;
  defaultAdminMode: boolean;
  gridColumns: number;
  compactMode: boolean;
}
```

### 3.3 Processing Flows

#### Action Execution Pipeline

```
┌──────────────────────────────────────────────────────────────────────┐
│                    ACTION EXECUTION PIPELINE                        │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  1. TRIGGER                                                           │
│     ┌─────────────────────────────────────────────────────────┐      │
│     │  User clicks action button                                │      │
│     │  - Button transitions to 'executing' state             │      │
│     │  - Spinner appears, button disabled                    │      │
│     └─────────────────────────────────────────────────────────┘      │
│                              │                                       │
│                              ▼                                       │
│  2. VALIDATE                                                          │
│     ┌─────────────────────────────────────────────────────────┐      │
│     │  Check action configuration                            │      │
│     │  - Verify required fields present                    │      │
│     │  - Validate paths exist (for app actions)              │      │
│     │  - Check admin requirement                            │      │
│     └─────────────────────────────────────────────────────────┘      │
│                              │                                       │
│            ┌────────────────┴────────────────┐                      │
│            ▼                                 ▼                      │
│     ┌──────────────┐                 ┌──────────────┐              │
│     │ Requires UAC  │                 │ No Admin     │              │
│     └──────┬───────┘                 └──────┬───────┘              │
│              │                                 │                      │
│              ▼                                 ▼                      │
│  3. ELEVATE                                                      │
│     ┌─────────────────────────────┐                                 │
│     │  Request elevation via UAC   │                                 │
│     │  - Show confirm dialog       │                                 │
│     │  - On confirm: proceed        │                                 │
│     │  - On cancel: abort          │                                 │
│     └─────────────────────────────┘                                 │
│                              │                                       │
│                              ▼                                       │
│  4. EXECUTE                                                          │
│     ┌─────────────────────────────────────────────────────────┐      │
│     │  Execute action via appropriate executor             │      │
│     │  - command: spawn PowerShell process                   │      │
│     │  - app: spawn application process                     │      │
│     │  - hosts: modify hosts file with elevation            │      │
│     │  - script: run script interpreter                    │      │
│     └─────────────────────────────────────────────────────────┘      │
│                              │                                       │
│                              ▼                                       │
│  5. RESULT                                                          │
│     ┌────────���─���──────────────────────────────────────────────┐      │
│     │  Process execution result                              │      │
│     │  - Success: show success animation, log result      │      │
│     │  - Error: show error animation, log error            │      │
│     │  - Notify user of completion                          │      │
│     │  - Update button state to idle                       │      │
│     └─────────────────────────────────────────────────────────┘      │
│                                                                       │
└──────────────────────────────────────────────────────────────────────┘
```

### 3.4 Module Design

#### Main Process Modules

```
src/main/
├── index.ts                    # Application entry point
│   ├── Application lifecycle   │
│   ├── Window management      │
│   └── Global error handling  │
│
├── ipc/
│   ├── handlers.ts            # IPC message handlers
│   │   ├── action-execute     │ # Handle action execution requests
│   │   ├── config-load        │ # Handle configuration loading
│   │   ├── settings-get      │ # Handle settings retrieval
│   │   └── settings-set      │ # Handle settings updates
│   │
│   └── channels.ts            # IPC channel definitions
│
├── actions/
│   ├── executor.ts          # Action execution coordinator
│   │   ├── CommandExecutor  │ # Execute command-type actions
│   │   ├── AppExecutor       │ # Execute app-type actions
│   │   ├── HostsExecutor     │ # Execute hosts-type actions
│   │   └── ScriptExecutor    │ # Execute script-type actions
│   │
│   ├── validators.ts         # Action configuration validation
│   └── helpers.ts            # Shared execution utilities
│
├── config/
│   ├── loader.ts             # Configuration file loader
│   ├── validator.ts          # Configuration schema validation
│   └── resolver.ts           # Path and variable resolution
│
├── security/
│   ├── elevation.ts          # UAC elevation handling
│   ├── sanitization.ts       # Input sanitization
│   └── permissions.ts        # Permission checking
│
├── storage/
│   ├── settings.ts           # Settings persistence
│   ├── history.ts           # Action execution history
│   └── logs.ts              # Application logging
│
└── utils/
    ├── logger.ts            # Logging utility
    ├── path.ts              # Path manipulation
    └── platform.ts         # Platform-specific utilities
```

#### Renderer Process Modules

```
src/renderer/
├── App.tsx                   # Root component
│
├── components/
│   ├── layout/
│   │   ├── TitleBar.tsx     # Custom title bar
│   │   ├── ActionGrid.tsx   # Action button container
│   │   └── StatusBar.tsx   # Status display
│   │
│   ├── actions/
│   │   ├── ActionButton.tsx # Individual action button
│   │   ├── ActionIcon.tsx  # Dynamic icon component
│   │   └── ActionBadge.tsx # Admin/loading badges
│   │
│   ├── modals/
│   │   ├── Confirm.tsx      # Confirmation dialog
│   │   ├── Error.tsx        # Error display
│   │   └── Settings.tsx    # Settings dialog
│   │
│   └── common/
���       ├── Button.tsx       # Reusable button
│       ├── Spinner.tsx     # Loading spinner
│       └── Icons.tsx        # Icon library
│
├── hooks/
│   ├── useActions.ts       # Action loading hook
│   ├── useExecution.ts     # Execution handling hook
│   ├── useIPC.ts           # IPC communication hook
│   └── useSettings.ts     # Settings management hook
│
└── context/
    ├── ActionContext.tsx   # Action state provider
    └── IPCContext.tsx      # IPC connection provider
```

---

## 4. Security Architecture

### 4.1 Threat Model

| Threat | Description | Mitigation |
|--------|-------------|--------------|
| **Privilege Escalation** | Unauthorized elevation to admin | UAC confirmation required, no auto-elevation |
| **Path Traversal** | Malicious path in action config | Path validation, whitelist allowed paths |
| **Command Injection** | Shell metacharacters in commands | Input sanitization, parameterized execution |
| **Configuration Tampering** | Modified action configs | Schema validation, signature verification |
| **Data Exfiltration** | Sensitive data sent externally | No network calls, local-only storage |

### 4.2 Security Layers

```
SECURITY LAYERS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┌─────────────────────────────────────────────┐
│  LAYER 4: Output Sanitization               │
│  - Sanitize all action results              │
│  - Remove sensitive data before display    │
│  - Clear memory after execution             │
└─────────────────────────────────────────────┘
                     │
┌─────────────────────────────────────────────┐
│  LAYER 3: Execution Isolation              │
│  - Run actions in separate processes       │
│  - No direct system access from renderer   │
│  - Timeout enforcement                     │
└─────────────────────────────────────────────┘
                     │
┌─────────────────────────────────────────────┐
│  LAYER 2: Input Validation                │
│  - Validate all IPC messages               │
│  - Schema validation for configs            │
│  - Sanitize user inputs                     │
└─────────────────────────────────────────────┘
                     │
┌─────────────────────────────────────────────┐
│  LAYER 1: Process Separation               │
│  - Main process handles system ops          │
│  - Renderer only handles UI               │
│  - Context bridge limits exposure          │
└─────────────────────────────────────────────┘
                     │
┌─────────────────────────────────────────────┐
│  LAYER 0: User Consent                    │
│  - UAC prompt for admin actions          │
│  - Confirmation dialogs                   │
│  - No silent executions                   │
└─────────────────────────────────────────────┘
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### 4.3 Permission Model

```typescript
enum Permission {
  READ_CONFIG = 'read:config',
  WRITE_CONFIG = 'write:config',
  EXECUTE_COMMAND = 'execute:command',
  EXECUTE_APP = 'execute:app',
  MODIFY_HOSTS = 'modify:hosts',
  RUN_AS_ADMIN = 'admin:elevate',
  READ_SETTINGS = 'read:settings',
  WRITE_SETTINGS = 'write:settings',
}

const PERMISSION_MATRIX = {
  default: {
    [Permission.READ_CONFIG]: true,
    [Permission.EXECUTE_COMMAND]: true,
    [Permission.EXECUTE_APP]: true,
    [Permission.READ_SETTINGS]: true,
  },
  admin: {
    [Permission.READ_CONFIG]: true,
    [Permission.WRITE_CONFIG]: true,
    [Permission.EXECUTE_COMMAND]: true,
    [Permission.EXECUTE_APP]: true,
    [Permission.MODIFY_HOSTS]: true,
    [Permission.RUN_AS_ADMIN]: true,
    [Permission.READ_SETTINGS]: true,
    [Permission.WRITE_SETTINGS]: true,
  },
}
```

---

## 5. Error Handling Architecture

### 5.1 Error Classification

```
ERROR CATEGORIES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┌─────────────────────────────────────────────┐
│  Category: USER_ERRORS                     │
├─────────────────────────────────────────────┤
│  - Invalid configuration                  │
│  - User cancelled action                │
│  - Permission denied                   │
│  - Invalid path                        │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  Category: SYSTEM_ERRORS                 │
├─────────────────────────────────────────────┤
│  - Process spawn failure                 │
│  - File system errors                   │
│  - Memory exhaustion                  │
│  - Platform incompatibility            │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  Category: ACTION_ERRORS                │
├─────────────────────────────────────────────┤
│  - Action execution failure            │
│  - Command timeout                   │
│  - Application not found             │
│  - Hosts file locked                 │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  Category: INTERNAL_ERRORS               │
├─────────────────────────────────────────────┤
│  - Uncaught exceptions                │
│  - Promise rejections                 │
│  - IPC communication failures         │
│  - State corruption                │
└─────────────────────────────────────────────┘
━━━━━━━━━━���━���━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### 5.2 Error Response Strategy

| Error Type | User Feedback | Logging | Recovery |
|------------|---------------|----------|-----------|
| Validation Error | Inline message, highlight field | Warning | Allow retry |
| Execution Error | Error dialog with details | Error | Offer retry |
| System Error | Error dialog, suggest restart | Error | Log and exit gracefully |
| Internal Error | Generic error message | Error | Attempt restart |

---

## 6. Performance Architecture

### 6.1 Performance Targets

| Metric | Target | Measurement |
|--------|--------|--------------|
| Cold Start | < 2 seconds | From launch to interactive |
| Hot Start | < 500ms | From click to button display |
| Action Execution (non-admin) | < 500ms | Command spawn to completion |
| Memory (idle) | < 120MB | After 1 minute of inactivity |
| Memory (active) | < 180MB | During action execution |
| CPU (idle) | < 1% | After 30 seconds of inactivity |

### 6.2 Optimization Strategies

| Strategy | Implementation |
|----------|----------------|
| **Lazy Loading** | Load actions on demand, defer modals |
| **Caching** | Cache configuration, icons, and settings |
| **Pre-rendering** | Pre-render icon components |
| **Process Pooling** | Reuse executor processes |
| **Debouncing** | Debounce settings saves |
| **Virtualization** | Only render visible buttons |

---

## 7. Platform Integration

### 7.1 System Tray

```
┌─────────────────────────────────────────────────────────────────┐
│                   SYSTEM TRAY FEATURES                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Tray Icon                                                     │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  - Default: App icon                                   │   │
│  │  - Executing: Animated/spinning indicator              │   │
│  │  - Success: Brief green overlay (2s)                  │   │
│  │  - Error: Brief red overlay (2s)                     │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  Tray Menu                                                     │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  [App Name]                         Header, disabled    │   │
│  │  ────────────────────────────────                   │   │
│  │  [Show Window]                    Toggle            │   │
│  │  [Quick Actions >]                Submenu          │   │
│  │  ────────────────────────────────                   │   │
│  │  [Settings]                       Opens dialog      │   │
│  │  [Quit]                          Exit app         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 7.2 Keyboard Shortcuts

| Shortcut | Action | Context |
|----------|--------|----------|
| `Space` | Execute selected action | Action focused |
| `Enter` | Execute selected action | Action focused |
| `Escape` | Close dialog / Minimize | Any |
| `Tab` | Navigate between actions | Grid |
| `Arrow Keys` | Navigate grid | Grid |
| `Ctrl+,` | Open settings | Global |
| `Ctrl+Q` | Quit application | Global |
| `Alt+F4` | Close window | Global |

---

## 8. Analytics & Telemetry

### 8.1 Tracked Events

| Event | Data | Privacy |
|-------|------|----------|
| Action Executed | Action ID, timestamp, result | No PII |
| Action Duration | Action ID, execution time | No PII |
| Error Occurred | Error type, stack trace | Anonymized |
| App Startup | Timestamp, version | No PII |
| Settings Changed | Setting key, value | No PII |

### 8.2 Data Storage

- All analytics stored locally only
- No external network transmission
- User can disable via settings
- Data retained for 30 days maximum

---

This concludes the System Design Document. For implementation details, see the [Architecture Documentation](architecture.md) and [Development Guide](development.md).
# QuickForge - Design Decisions & Process

## Document Overview

This document captures the key design decisions made during QuickForge's development, explaining the rationale behind technical choices, architectural patterns, and UX design. It serves as a reference for understanding why the application is designed the way it is.

---

## 1. Technology Selection

### 1.1 Framework Choice: Electron

**Decision**: Use Electron as the desktop application framework.

| Factor | Consideration | Decision |
|--------|---------------|----------|
| **Cross-Platform** | Need to support Windows primarily, macOS potentially | Electron provides excellent cross-platform support with minimal code changes |
| **Web Skills** | Team proficient in React/web technologies | Electron leverages existing JavaScript/React knowledge |
| **Node Integration** | Need deep system access for admin operations | Electron provides direct Node.js access in main process |
| **Distribution** | Need simple executable distribution | Electron apps package as single executables per platform |
| **Alternative Evaluated**: Tauri | Go-based, smaller bundle size, less mature | Chose Electron for maturity, ecosystem, and faster development |

**Rationale**: Electron was chosen over Tauri for its mature ecosystem, extensive documentation, and the team's existing expertise with React. While Tauri offers smaller bundle sizes, the development velocity and available resources with Electron were prioritized.

**References**:
- Electron Official Documentation: https://www.electronjs.org/docs
- Comparison: Tauri vs Electron (2024)

### 1.2 UI Library: React

**Decision**: Use React for the user interface.

| Factor | Consideration | Decision |
|--------|---------------|----------|
| **Component Model** | Need reusable UI components | React's component-based architecture is ideal |
| **State Management** | Complex UI state (actions, execution state) | React hooks provide excellent state management |
| **Ecosystem** | Need ready-made components | Rich ecosystem with UI libraries available |
| **Alternative Evaluated**: Vue, Svelte | Both excellent choices | Chose React for job market relevance and team experience |

**Rationale**: React provides a mature, stable foundation with excellent TypeScript support. The component model maps well to the application's needs, and the large ecosystem means solutions to common problems are readily available.

### 1.3 Build Tool: Vite

**Decision**: Use Vite as the build tool.

| Factor | Consideration | Decision |
|--------|---------------|----------|
| **Speed** | Need fast development cycle | Vite offers near-instant server start |
| **HMR** | Need fast hot module replacement | Vite's HMR is exceptional |
| **Build Output** | Need optimized production builds | Vite produces highly optimized bundles |
| **Electron Support** | Need Electron compatibility | electron-vite provides excellent integration |

**Rationale**: Vite significantly improves the development experience compared to webpack. The near-instant server start and fast HMR make the development cycle much more productive.

### 1.4 Language: TypeScript

**Decision**: Use TypeScript exclusively.

| Factor | Consideration | Decision |
|--------|---------------|----------|
| **Type Safety** | Need catch errors at compile time | TypeScript provides compile-time checking |
| **Refactoring** | Need safe code changes | Types make refactoring significantly safer |
| **Documentation** | Need self-documenting code | Types serve as inline documentation |
| **IDE Support** | Need excellent tooling | TypeScript enables superior IDE support |

**Rationale**: TypeScript eliminates an entire class of runtime errors and significantly improves the development experience through better tooling. The initial setup overhead pays dividends throughout the project lifecycle.

### 1.5 Styling: Tailwind CSS

**Decision**: Use Tailwind CSS for styling.

| Factor | Consideration | Decision |
|--------|---------------|----------|
| **Utility-First** | Need rapid UI development | Tailwind enables fast prototyping |
| **Consistency** | Need design system | Tailwind enforces consistency via config |
| **Bundle Size** | Need small CSS output | Tailwind purges unused styles |
| **Learning Curve** | Need consider team familiarity | Some initial learning required |

**Rationale**: Tailwind CSS's utility-first approach enables rapid UI development while maintaining consistency. The configuration file serves as the single source of truth for design tokens.

---

## 2. Architecture Decisions

### 2.1 Process Model: Main/Renderer Separation

**Decision**: Strictly separate main and renderer processes.

```
MAIN PROCESS (Node.js)                    RENDERER PROCESS (Chromium)
┌──────────────────────────┐          ┌──────────────────────────┐
│                         │          │                         │
│  - Window management    │          │  - UI rendering        │
│  - Action execution    │   IPC    │  - User interaction    │
│  - File system       │◄────────►│  - State management   │
│  - System tray      │  Bridge   │  - Display logic     │
│  - Admin elevation │          │                         │
│                         │          │                         │
└──────────────────────────┘          └──────────────────────────┘

Context Bridge APIs (Limited Exposure):
- quickforge:executeAction
- quickforge:getConfig
- quickforge:getSettings
- quickforge:onActionResult
```

**Alternatives Considered**:

| Alternative | Pros | Cons |
|------------|------|------|
| Single Process | Simpler IPC, faster communication | Security risk, harder to debug |
| Multiple Renderer | Load balancing | Over-engineering for simple app |

**Rationale**: The two-process model provides essential security isolation. The renderer process (running in Chromium) should never have direct access to system resources. All system operations must go through the main process via the context bridge.

**Security Implication**: This separation prevents renderer vulnerabilities from compromising the entire system. If the renderer is compromised, an attacker only has access to the UI layer.

### 2.2 Configuration Storage: JSON Files

**Decision**: Use JSON files for configuration storage.

| Factor | Consideration | Decision |
|--------|---------------|----------|
| **Human Readable** | Need to inspect/edit manually | JSON is readable and editable |
| **Interoperability** | Need to share configs | JSON works across platforms |
| **Validation** | Need schema validation | JSON Schema provides validation |
| **Alternative Evaluated**: YAML | More readable, less common | Chose JSON for ecosystem support |

**Rationale**: JSON provides a good balance between human readability and machine parsing. The ecosystem support for JSON Schema validation is mature and well-documented.

### 2.3 State Management: React Context + Hooks

**Decision**: Use React Context and hooks for state management instead of external libraries.

```
STATE MANAGEMENT PATTERN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┌─────────────────────────────────────────────────┐
│  Context Providers (Global State)                │
├────────���────────────────────────────────────────┤
│                                                 │
│  ActionContext                                  │
│  ├─ actions: Action[]                          │
│  ├─ loadActions(): void                        │
│  └─ executeAction(id): Promise                │
│                                                 │
│  SettingsContext                               │
│  ├─ settings: AppSettings                   │
│  ├─ updateSetting(): void                  │
│  └─ resetSettings(): void                   │
│                                                 │
│  IPCContext                                   │
│  ├─ connected: boolean                     │
│  ├─ invoke(): Promise                      │
│  └─ on(): void                             │
│                                                 │
└─────────────────────────────────────────────────┘
```

**Alternatives Considered**:

| Alternative | Pros | Cons |
|------------|------|------|
| Redux | Powerful state management | Overkill for app scope |
| Zustand | Simpler than Redux | Not needed for app complexity |
| Jotai | Atomic state | Additional dependency |

**Rationale**: For an application of this scope, React's built-in Context API + hooks provides sufficient state management capability without adding external dependencies. The application state is simple enough that a full state management library would add unnecessary complexity.

### 2.4 IPC Communication: Typed Channels

**Decision**: Define strict TypeScript interfaces for all IPC communication.

```typescript
// src/preload/types.ts
export interface IPCChannels {
  'action:execute': {
    request: ExecuteActionRequest;
    response: ExecuteActionResponse;
  };
  'config:load': {
    request: void;
    response: ActionsConfiguration;
  };
  'settings:get': {
    request: void;
    response: AppSettings;
  };
  'settings:set': {
    request: Partial<AppSettings>;
    response: void;
  };
}
```

**Rationale**: Strict typing on IPC channels prevents runtime errors and provides excellent IDE support. The preload script acts as the contract between main and renderer.

---

## 3. UX Design Decisions

### 3.1 Interface Paradigm: Big Buttons

**Decision**: Use large, clickable button cards as the primary interface.

```
┌─────────────────────────────────────────────────────────────────┐
│                  INTERFACE COMPARISON                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  QUICKFORGE APPROACH              TRADITIONAL APPROACH          │
│  ┌─────────┐ ┌─────────┐         ┌─────────────────────────┐   │
│  │ ███████ │ │ ███████ │         │ ⋮ Menu 1              │   │
│  │ ███████ │ │ ███████ │         │   ├─ Submenu A        │   │
│  │ [ICON]  │ │ [ICON]  │         │   └─ Submenu B        │   │
│  │ Action  │ │ Action  │         │ ⋮ Menu 2              │   │
│  │ Name   │ │ Name   │         │   └─ Submenu           │   │
│  │        │ │        │         │ ⋮ Menu 3              │   │
│  │   ✓    │ │   ✓    │         │   └─ Submenu           │   │
│  └─────────┘ └─────────┘         └─────────────────────────┘   │
│                                                                  │
│  Pros:                                  Pros:                  │
│  + Single click to execute           + More actions fit       │
│  + Visual confirmation               + Categorized           │
│  + Touch-friendly                    + Keyboard navigable     │
│  + Quick recognition                                     │   │
│                                                                  │
│  Cons:                                  Cons:                  │
│  - Limited actions visible           - Multiple clicks        │
│  - Requires scroll                  - Hidden options        │
│  - No search                        - Learning curve        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Rationale**: The big button interface directly addresses the application's core value proposition: quick execution. Traditional menu systems require navigation; buttons enable immediate action.

### 3.2 Visual Feedback: State Indicators

**Decision**: Provide instant visual feedback for all button states.

```
VISUAL FEEDBACK STATES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DEFAULT STATE                    HOVER STATE
┌─────────────────────┐        ┌─────────────────────┐
│                     │        │                     │
│    ┌─────────┐      │        │    ┌─────────┐      │
│    │  [Icon] │      │        │    │  [Icon] │      │
│    │ Action  │      │        │    │ Action  │      │
│    │  Name   │      │        │    │  Name   │      │
│    └─────────┘      │        │  + glow border       │
│                     │        │    + transform       │
│                     │        │    + bg change     │
└─────────────────────┘        └─────────────────────┘

EXECUTING STATE                  SUCCESS STATE
┌─────────────────────┐        ┌─────────────────────┐
│                     │        │                     │
│    ┌─────────┐      │        │    ┌─────────┐      │
│    │  ◉-spin │      │        │    │  ✓     │      │
│    │        │      │        │    │Action  │      │
│    │ Wait... │      │        │    │Done!   │      │
│    └─────────┘      │        │  + pulse anim       │
│  button disabled   │        │  + green overlay   │
│                     │        │    reverts in 2s  │
└─────────────────────┘        └─────────────────────┘

ERROR STATE
┌─────────────────────┐
│                     │
│    ┌─────────┐      │
│    │  ✗     │      │
│    │Action  │      │
│    │Failed! │      │
│  + shake anim     │
│  + red overlay    │
│  + error dialog   │
└─────────────────────┘
```

**Rationale**: Users must always know the current state. Any ambiguity leads to confusion and repeated clicks. The state machine ensures predictable behavior.

### 3.3 Admin Actions: Confirmation Required

**Decision**: Require explicit confirmation for all admin actions.

```
ADMIN CONFIRMATION WORKFLOW
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

User Clicks Admin Action
        │
        ▼
┌─────────────────────┐
│ Show Confirmation   │◄────────────────────────────┐
│ Dialog             │                              │
│ - Action name      │                              │
│ - Description      │                              │ User Clicks "Cancel"
│ - Risk warning    │                              │        │
│ - [Cancel] [Confirm]│                            │        ▼
└─────────────────────┘                            │ ┌─────────────────────┐
        │                                       │ │ Action aborted     │
        │ User Clicks "Confirm"                 │ │ Logged as cancel  │
        ▼                                       │ │ Return to idle  │
┌─────────────────────┐                         └─────────────────────┘
│ Request UAC Elevation│
│ via Windows API     │
└─────────────────────┘
        │
        ▼
┌─────────────────────┐
│ Execute action in   │
│ elevated context   │
└─────────────────────┘
```

**Rationale**: Administrative actions can have system-wide consequences. Requiring confirmation:
1. Prevents accidental execution
2. Forces user awareness of the action
3. Provides an undo point (cancel)

---

## 4. Security Decisions

### 4.1 No Automatic Elevation

**Decision**: Never automatically elevate; always require user consent.

```typescript
// BAD: Auto-elevation
function executeCommand(command: string) {
  spawn('powershell.exe', ['-Command', command]) // ❌ Risky
}

// GOOD: Explicit elevation
function executeCommand(command: string, requireAdmin: boolean) {
  if (requireAdmin) {
    promptUAC() // ✓ Requires consent
  }
  spawn(...)
}
```

**Rationale**: Automatic elevation is a security anti-pattern. Users should always be aware when their software is attempting to gain elevated privileges.

### 4.2 Context Isolation Enabled

**Decision**: Enable context isolation in Electron.

```typescript
// BrowserWindow configuration
const window = new BrowserWindow({
  webPreferences: {
    nodeIntegration: false,        // ✓ Required
    contextIsolation: true,        // ✓ Required
    sandbox: true,                 // ✓ Recommended
    preload: path.join(__dirname, 'preload.js')
  }
})
```

**Rationale**: Context isolation ensures that the preload script is the only bridge between renderer and main. This prevents prototype pollution and ensures clean separation.

### 4.3 Input Sanitization

**Decision**: Sanitize all user inputs before use in commands.

```typescript
function sanitizeCommand(input: string): string {
  // Remove potentially dangerous characters
  return input
    .replace(/[;&|`$(){}[\]<>]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
}
```

**Rationale**: Even with admin privileges, the application should follow the principle of least privilege. Sanitization prevents command injection.

---

## 5. Performance Decisions

### 5.1 Lazy Loading

**Decision**: Lazy load action executors and optional components.

```typescript
// Lazy load action executors
const executorModules = {
  command: () => import('./executors/CommandExecutor'),
  app: () => import('./executors/AppExecutor'),
  hosts: () => import('./executors/HostsExecutor'),
}

async function executeAction(action: Action) {
  const executor = await executorModules[action.type]() // Load on demand
  return executor.run(action)
}
```

**Rationale**: Only load the code needed for the current action. This keeps initial load time minimal.

### 5.2 Caching Configuration

**Decision**: Cache parsed configuration in memory.

```typescript
let configCache: ActionsConfiguration | null = null

function loadConfig(): ActionsConfiguration {
  if (configCache) return configCache  // Return cached
  configCache = parseConfig(readFile(configPath)) // Parse and cache
  return configCache
}
```

**Rationale**: Configuration doesn't change during runtime. Caching eliminates repeated file I/O.

---

## 6. Build & Distribution Decisions

### 6.1 Builder: electron-builder

**Decision**: Use electron-builder for packaging.

| Factor | Consideration | Decision |
|--------|---------------|----------|
| **Platforms** | Need Windows + macOS support | electron-builder supports both |
| **Code Signing** | Need to sign executables | Built-in support |
| **Auto-Update** | May need updates later | electron-updater integration |
| **Alternative Evaluated**: electron-forge | More modular | Chose electron-builder for simplicity |

**Rationale**: electron-builder provides a straightforward packaging experience with excellent defaults. The configuration is minimal, and the output is reliable.

### 6.2 Update Strategy: Manual Updates

**Decision**: No automatic updates in initial version.

```
UPDATE STRATEGY EVOLUTION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

VERSION 1.x          VERSION 2.x          FUTURE
─────────────────────────────────────────────────
Manual downloads  Auto-update         Auto-update
from GitHub        opt-in             by default
                                     │
                                     ▼
                                    ┌───────────┐
                                    │  Release  │
                                    │  Server   │
                                    └───────────┘
```

**Rationale**: Automatic updates add significant complexity and potential security concerns. For version 1.x, manual updates via GitHub releases are sufficient.

---

## 7. Project Management Decisions

### 7.1 Version Strategy: Semantic Versioning

**Decision**: Follow Semantic Versioning (SemVer).

```
VERSION FORMAT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MAJOR.MINOR.PATCH
  │    │    │
│  │    │    └─ Bug fixes, no breaking changes
│  │    └─────── New features, backward compatible
│  └────────────── Breaking changes, deprecated APIs
└────────────────── QuickForge 1.x.x
```

**Rationale**: SemVer is the industry standard and clearly communicates the nature of changes.

### 7.2 Branch Strategy: Git Flow

**Decision**: Use a simplified Git Flow.

```
GIT WORKFLOW
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

main ─────●─────●─────●─────●─────●─────●─────►
          │     │     │     │     │     │     │
          │     │     │     │     │     │     │
          ▼     ▼     ▼     ▼     ▼     ▼     ▼
develop ──●─────●─────●─────●─────●─────●─────►
          │     │
          │     └──●── feature/new-action
          │
          └──●────●── fix/bug-fix
               │
               └── chore/docs
```

**Branches**:

| Branch | Purpose | Merges Into |
|--------|---------|-------------|
| `main` | Production code | - |
| `develop` | Integration | main (on release) |
| `feature/*` | New features | develop |
| `fix/*` | Bug fixes | develop |
| `chore/*` | Maintenance | develop |

### 7.3 Release Process

```
RELEASE WORKFLOW
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━���━

1. Update Version
   └─ npm version patch|minor|major

2. Build
   └─ npm run build

3. Test
   └─ npm run test
   └─ npm run e2e

4. Package
   └─ npm run package

5. Release
   └─ Create GitHub release
   └─ Upload binaries

6. Tag
   └─ git tag v1.x.x
   └─ git push --tags
```

---

## 8. Future Considerations

### 8.1 Planned Technology Changes

| Technology | Current | Potential Future | Reason |
|------------|---------|------------------|--------|
| Styling | Tailwind | CSS Modules | More control, less runtime |
| State | Context | Zustand | If complexity increases |
| Testing | Vitest | Playwright | Better E2E coverage |

### 8.2 Features Under Consideration

1. **Custom Action Creator**: In-app UI for creating custom actions
2. **Action History**: Track and replay past actions
3. **Global Shortcuts**: System-wide keyboard shortcuts
4. **Plugin System**: Third-party action extensions

---

## 9. Decision Log

| Date | Decision | Status | Notes |
|------|----------|--------|-------|
| 2024-01 | Use Electron | ✅ Implemented | Mature ecosystem |
| 2024-01 | Use React | ✅ Implemented | Team expertise |
| 2024-01 | Use Vite | ✅ Implemented | Development speed |
| 2024-01 | TypeScript only | ✅ Implemented | Type safety |
| 2024-01 | Big button UI | ✅ Implemented | Quick access focus |
| 2024-01 | JSON config | ✅ Implemented | Human readable |
| 2024-01 | No auto-update | ✅ Implemented | Initial version |
| 2024-01 | Context isolation | ✅ Implemented | Security |

---

This document will be updated as new decisions are made during development. For the current implementation state, see the [Architecture Documentation](architecture.md).
# QuickForge - Workflows & Processes

## Document Overview

This document provides detailed diagrams and explanations of QuickForge's workflows, covering user interaction flows, system processes, and error handling paths. The objective is to create a complete reference for understanding how the application behaves in various scenarios.

---

## 1. User Interaction Flows

### 1.1 Primary User Flow: Execute Action

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                     PRIMARY FLOW: EXECUTE ACTION                              │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│ START                                                                         │
│  │                                                                             │
│  ▼                                                                             │
│ ┌──────────────────────┐                                                    │
│ │ User launches app     │                                                    │
│ └──────────┬───────────┘                                                    │
│            │                                                                     │
│            ▼                                                                     │
│ ┌──────────────────────┐                                                    │
│ │ App loads           │                                                    │
│ │ - Read config      │                                                    │
│ │ - Check admin     │                                                    │
│ │ - Build buttons   │                                                    │
│ │ - Show grid       │                                                    │
│ └──────────┬───────────┘                                                    │
│            │                                                                     │
│            ▼                                                                     │
│ ┌──────────────────────┐                                                    │
│ │ User sees action   │                                                    │
│ │ buttons           │                                                    │
│ └──────────┬───────────┘                                                    │
│            │                                                                     │
│            ▼                                                                     │
│ ┌──────────────────────┐                                                    │
│ │ User clicks action  │◄──────────────────────┐                              │
│ └──────────┬───────────┘                      │                              │
│            │                                    │                              │
│            ▼                                    │                              │
│ ┌──────────────────────┐                        │                              │
│ │ Action requires     │                        │                              │
│ │ admin?            │                        │                              │
│ └──────────┬───────────┘                        │                              │
│            │                                    │                              │
│     ┌──────┴──────┐                            │                              │
│     ▼             ▼                            │                              │
│ YES│            NO│                             │                              │
│     ▼             ▼                             │                              │
│ ┌──────────────┐  │                            │                              │
│ │ Show confirm│  │                            │                              │
│ │ dialog     │  │                            │                              │
│ └──────┬─────┘  │                            │                              │
│        │        │  │                            │                              │
│        ▼        │  │                            │                              │
│  ┌─────────┐   │  │                            │                              │
│  │ Confirm │   │  │  ┌────────────┐         │                              │
│  │ clicked│   │  │  │ Set button │         │                              │
│  └───┬─────┘   │  │  │ to loading │         │                              │
│      │        │  │  │ state      │         │                              │
│      │        │  │  └──────┬─────┘         │                              │
│      ▼        │  │         │                │                              │
│ ┌──────────┐ │  │         ▼                │                              │
│ │ Request  │ │  │         │                │                              │
│ │ UAC      │ │  │         │                │                              │
│ └────┬─────┘ │  │         │                │                              │
│      │        │  │         │                │                              │
│  ┌───┴───┐   │  │         │                │                              │
│  │ UAC   │   │  │         ▼                │                              │
│  │ denied│   │  │         │                │                              │
│  └──┬───┘   │  │         │                │                              │
│     │       │  │         │                │                              │
│     ▼       │  │         ▼                ▼                              │
│ ┌───────┐   │  │    ┌─────────────────┐   │                              │
│ │Abort │   │  │    │ Execute action  │   │                              │
│ │action│   │  │    │ in main proc  │   │                              │
│ └──┬───┘  │  │    └───────┬───────┘   │                              │
│    │      │  │            │           │                              │
│    ▼      │  │            ▼           │                              │
│ ┌──────┐  │  │    ┌───────────┐      │                              │
│ │return│  │  │    │ Action    │      │                              │
│ │to idle│ │  │    │ completed │      │                              │
│ └──────┘  │  │    └─────┬─────┘      │                              │
│            │  │          │            │                              │
│            │  │    ┌────┴────┐     │                              │
│            │  │    ▼         ▼      │                              │
│            │  │ SUCCESS    ERROR  │                              │
│            │  │    ▼         ▼      │                              │
│            │  │ ┌─────────┐ ┌─────────┐ │                              │
│            │  │ │Show    │ │Show    │ │                              │
│            │  │ │success │ │error  │ │                              │
│            │  │ │state   │ │dialog │ │                              │
│            │  │ └───┬────┘ └───┬────┘ │                              │
│            │  │     │          │       │                              │
│            │  │     └────┬─────┘       │                              │
│            │  │          ▼              │                              │
│            │  │ ┌──────────────────┐    │                              │
│            │  │ │Reset button to   │    │                              │
│            │  │ │idle state       │    │                              │
│            │  │ └──────────────────┘    │                              │
│            │  │                        │                              │
│            │  └─────────────────────────┘                              │
│            ▼                                                         END      │
│ ┌──────────────────────┐                                                    │
│ │ Action complete   │                                                    │
│ └──────────────────┘                                                    │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Configuration Flow

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                     CONFIGURATION LOADING FLOW                            │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│ START                                                                         │
│  │                                                                             │
│  ▼                                                                             │
│ ┌──────────────────────────────────────────────┐                           │
│ │ Load bundled config                           │                           │
│ │ config/actions.json                          │                           │
│ └──────────────────────┬───────────────────┘                           │
│                          │                                                 │
│                          ▼                                                 │
│ ┌──────────────────────────────────────────────┐                           │
│ │ Validate bundled config                      │                           │
│ │ - Schema validation                         │                           │
│ │ - Required fields check                   │                           │
│ │ - Type checks                              │                           │
│ └────���──────────┬──────────────────┬──────────┘                           │
│                 │                  │                                       │
│         ┌───────┴───────┐          │                                       │
│         ▼               ▼          │                                       │
│      VALID          INVALID       │                                       │
│         │               │          │                                       │
│         ▼               ▼          │                                       │
│ ┌───────────────┐  ┌──────────────┐│                                       │
│ │Load user     │  │Log error    ││                                       │
│ │config       │  │Use bundled   ││                                       │
│ │%APPDATA%/   │  │only         ││                                       │
│ │QuickForge/  │  └─────────────┘│                                       │
│ │actions.json │          │        │                                       │
│ └─────┬───────┘          │        │                                       │
│       │                 │        │                                       │
│       ▼                 │        │                                       │
│  ┌─────────┐           │        │                                       │
│  │Exists?  │           │        │                                       │
│  └───┬─────┘           │        │                                       │
│      │                 │        │                                       │
│ ┌────┴────┐            │        │                                       │
│ ▼         ▼            │        │                                       │
│YES       NO            │        │                                       │
│ │         │            │        │                                       │
│ ▼         ▼            │        │                                       │
│┌────────────┐         │        │                                       │
││Validate   │         │        │                                       │
││user config│         │        │                                       │
│└────┬─────┘         │        │                                       │
│     │               │        │                                       │
│     ▼               │        │                                       │
│ ┌────────┐          │        │                                       │
│ │Merge   │          │        │                                       │
│ │configs │          │        │                                       │
│ └───┬────┘          │        │                                       │
│     │               │        │                                       │
│     ▼               │        │                                       │
│ ┌──────────────┐    │        │                                       │
│ │Build action │    │        │                                       │
│ │button list │    │        │                                       │
│ └────────────┘    │        │                                       │
│                    │        │                                       │
│                    ▼        │                                       │
│           ┌──────────────┐│                                       │
│           │Return action││                                       │
│           │list to UI  ││                                       │
│           └───────────┘┘                                       │
│                                                                               │
│ END                                                                        │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 1.3 Settings Flow

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                        SETTINGS MANAGEMENT FLOW                              │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│ SETTINGS READ                                                            │
│ ═════════════════════════════                                            │
│                                                                              │
│ START                                                                         │
│  │                                                                             │
│  ▼                                                                             │
│ ┌──────────────────────────────────────────────┐                           │
│ │ Load settings from                           │                           │
│ │ %APPDATA%/QuickForge/settings.json           │                           │
│ └───────────────┬───────────────────────────────┘                           │
│                │                                                            │
│                ▼                                                            │
│ ┌──────────────────────────────────────────────┐                           │
│ │ Settings file exists?                       │                           │
│ └───────────────┬───────────────────────────────┘                           │
│                │                                                            │
│         ┌──────┴──────┐                                                     │
│         ▼             ▼                                                     │
│        YES            NO                                                    │
│         │             │                                                     │
│         ▼             ▼                                                     │
│ ┌─────────────┐  ┌──────────────���─���───────┐                               │
│ │Parse and    │  │Create default        │                               │
│ │validate    │  │settings            │                               │
│ └──────┬─────┘  └─────────────┬─────────┘                               │
│        │                     │                                           │
│        ▼                     │                                           │
│ ┌─────────────┐            │                                           │
│ │Return to  │            │                                           │
│ │app        │            │                                           │
│ └──────┬─────┘            │                                           │
│        │                   │                                           │
│        └───────┬───────────┘                                           │
│                ▼                                                        │
│           END                                                            │
│                                                                              │
│ SETTINGS WRITE                                                           │
│ ═════════════════════════════                                            │
│                                                                              │
│ START                                                                         │
│  │                                                                             │
│  ▼                                                                             │
│ ┌──────────────────────────────────────────────┐                           │
│ │ User updates setting in UI                  │                           │
│ └───────────────┬───────────────────────────────┘                           │
│                │                                                            │
│                ▼                                                            │
│ ┌──────────────────────────────────────────────┐                           │
│ │ Debounce save (500ms)                         │                           │
│ └───────────────┬───────────────────────────────┘                           │
│                │                                                            │
│                ▼                                                            │
│ ┌──────────────────────────────────────────────┐                           │
│ │ Serialize settings to JSON                     │                           │
│ │ Merge with existing settings                 │                           │
│ └───────────────┬───────────────────────────────┘                           │
│                │                                                            │
│                ▼                                                            │
│ ┌──────────────────────────────��─��─────────────┐                           │
│ │ Write to %APPDATA%/QuickForge/settings.json │                           │
│ │ (atomic write - write temp then rename)     │                           │
│ └───────────────┬───────────────────────────────┘                           │
│                │                                                            │
│                ▼                                                            │
│ ┌──────────────────────────────────────────────┐                           │
│ │ Success?                                    │                           │
│ └───────────────┬───────────────────────────────┘                           │
│                │                                                            │
│         ┌──────┴──────┐                                                     │
│         ▼             ▼                                                     │
│       YES            NO                                                    │
│         │             │                                                     │
│         ▼             ▼                                                     │
│   ┌──────────┐  ┌─────────────┐                                            │
│   │Return OK │  │Retry (3x)  │                                            │
│   └────┬─────┘  │  │           │                                            │
│        │        │  └─────┬─────┘                                             │
│        │        │        │                                                   │
│        └────┬───┴────────┘                                                   │
│             ▼                                                             │
│        END                                                                 │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. System Processes

### 2.1 Application Startup Process

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                     APPLICATION STARTUP PROCESS                              │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│ MAIN PROCESS                                                                │
│ ═════════════                                                             │
│                                                                              │
│ [1] Entry Point - main/index.ts                                             │
│     │                                                                      │
│     ▼                                                                      │
│ [2] Initialize Logging                                                     │
│     │  - Setup electron-log                                                │
│     │  - Create log directory                                             │
│     │  - Write startup message                                           │
│     ▼                                                                      │
│ [3] Parse CLI Arguments                                                    │
│     │  - --dev: development mode                                          │
│     │  --no-sandbox: disable sandbox (dev only)                          │
│     │  - --hidden: start minimized                                        │
│     ▼                                                                      │
│ [4] Create Application Window                                             │
│     │  - Set window properties (size, frame, etc.)                      │
│     │  - Register window event handlers                                   │
│     ▼                                                                      │
│ [5] Initialize Security                                                    │
│     │  - Check context isolation                                         │
│     │  - Configure preload script                                         │
│     │  - Setup IPC handlers                                               │
│     ▼                                                                      │
│ [6] Load Configuration                                                     │
│     │  - Load bundled actions.json                                       │
│     │  - Load user actions.json                                           │
│     │  - Validate and merge                                               │
│     ▼                                                                      │
│ [7] Setup System Integration                                                │
│     │  - Register global shortcuts                                       │
│     │  - Setup system tray (if enabled)                                   │
│     │  - Register file associations (if any)                             │
│     ▼                                                                      │
│ [8] Show Window                                                            │
│     │  - If not --hidden: show window                                     │
│     │  - If --hidden: hide to tray                                          │
│     ▼                                                                      │
│ [9] Ready                                                                 │
│     │  - Emit 'ready' event                                                │
│     │  - Start action execution handlers                                  │
│     │                                                                     │
│     ▼                                                                      │
│ END                                                                       │
│                                                                              │
│ RENDERER PROCESS                                                           │
│ ══════════════════                                                         │
│                                                                              │
│ [A] Renderer Loads                                                         │
│     │  - Load index.html                                                  │
│     │  - Initialize React                                                │
│     │                                                                     │
│     ▼                                                                      │
│ [B] Establish IPC Connection                                               │
│     │  - Connect to main process                                          │
│     │  - Register event handlers                                        │
│     ▼                                                                      │
│ [C] Request Configuration                                                   │
│     │  - Send 'config:load' IPC                                          │
│     │  - Receive action definitions                                      │
│     ▼                                                                      │
│ [D] Request Settings                                                      │
│     │  - Send 'settings:get' IPC                                        │
│     │  - Receive settings object                                           │
│     ▼                                                                      │
│ [E] Render UI                                                              │
│     │  - Build action buttons from config                                  │
│     │  - Apply settings (theme, grid, etc.)                              │
│     │  - Display main interface                                         │
│     ▼                                                                      │
│ [F] Interactive                                                           │
│     │  - App ready for user interaction                                  │
│     │                                                                     │
│     ▼                                                                      │
│ END                                                                       │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Action Execution Process

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                        ACTION EXECUTION PROCESS                                │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│ EXECUTION PHASES                                                              │
│ ═════════════════                                                          │
│                                                                              │
│ PHASE 1: VALIDATION                                                          │
│ ┌────────────────────────────────────────────────────────────────────────┐  │
│ │                                                               │         │
│ │ INPUT: action: Action                                          │         │
│ │                                                                │         │
│ │ ┌─────────────────────────────────────────────────────────────┐   │         ��
�� │ │ 1. Check required fields present                        │   │         │
│ │ │    - id, name, type, config                           │   │         │
│ │ └─────────────────────────────────────────────────────────────┘   │         │
│ │                              │                                 │         │
│ │                              ▼                                 │         │
│ │ ┌─────────────────────────────────────────────────────────────┐   │         │
│ │ │ 2. Validate action type                              │   │         │
│ │ │    - Must be: command, app, hosts, script           │   │         │
│ │ └─────────────────────────────────────────────────────────────┘   │         │
│ │                              │                                 │         │
│ │                              ▼                                 │         │
│ │ ┌─────────────────────────────────────────────────────────────┐   │         │
│ │ │ 3. Validate type-specific config                          │   │         │
│ │ │    - command: command string                            │   │         │
│ │ │    - app: path exists                                  │   │         │
│ │ │    - hosts: operation + entries                       │   │         │
│ │ │    - script: script + interpreter                     │   │         │
│ │ └─────────────────────────────────────────────────────────────┘   │         │
│ │           │                                 │                        │         │
│ │     ┌─────┴─────┐                   │                            │         │
│ │     ▼           ▼                   │                            │         │
│ │  VALID      INVALID                 │                            │         │
│ │     │           │                   │                            │         │
│ │     ▼           ▼                   │                            │         │
│ │ ┌──────────┐ ┌────────────────────┐ │                            │         │
│ │ │Return ok │ │Return validation │ │                            │         │
│ │ │to exec  │ │error           │ │                            │         │
│ │ └──────────┘ └────────────────────┘ │                            │         │
│ │                                                               │         │
│ └────────────────────────────────────────────────────────────────┘  │
│                     │                                                      │
│                     ▼                                                      │
│ PHASE 2: PERMISSION CHECK                                                    │
│ ┌────────────────────────────────────────────────────────────────────────┐  │
│ │                                                               │         │
│ │ IF requiresAdmin = true                                        │         │
│ │     │                                                         │         │
│ │     ▼                                                         │         │
│ │ ┌─────────────────────────────────────────────────────────────┐       │         │
│ │ │ Check if already running as admin                     │       │         │
│ │ └─────────────────────────────────────────────────────────────┘       │         │
│ │     │                                                         │         │
│ │     ▼                                                         │         │
│ │ ┌─────────────────────────────────────────────────────────────┐       │         │
│ │ │ If not admin:                                             │       │         │
│ │ │   - Show UAC prompt                                       │       │         │
│ │ │   - Wait for response                                    │       │         │
│ │ └─────────────────────────────────────────────────────────────┘       │         │
│ │                                                               │         │
│ │     ┌───────────┐               ┌───────────┐                    │         │
│ │     ▼           ▼               ▼           ▼                    │         │
│ │  GRANTED    DENIED         N/A         N/A                    │         │
│ │     │           │               │           │                    │         │
│ │     ▼           ▼               │           │                    │         │
│ │ ┌──────────┐ ┌───────────┐  │           │                    │         │
│ │ │Continue │ │Return    │  │           │                    │         │
│ │ │execution│ │access   │  │           │                    │         │
│ │ │         │ │denied   │  │           │                    │         │
│ │ └─────────┘ └─────────┘  │           │                    │         │
│ │                          │           │                    │         │
│ │                          ▼           ▼                    │         │
│ │                    ┌──────────┐ ┌──────────┐             │         │
│ │                    │Continue  │ │Return    │             │         │
│ │                    │execution │ │execution│             │         │
│ │                    │          │ │error    │             │         │
│ │                    └──────────┘ └──────────┘             │         │
│ │                                                               │         │
│ └────────────────────────────────────────────────────────────────┘  │
│                     │                                                      │
│                     ▼                                                      │
│ PHASE 3: EXECUTION                                                       │
│ ┌────────────────────────────────────────────────────────────────────────┐  │
│ │                                                               │         │
│ │ SWITCH action.type                                             │         │
│ │                                                               │         │
│ │  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐   │         │
│ │  │ COMMAND   │ │ APP       │ │ HOSTS     │ │ SCRIPT   │   │         │
│ │  └─────┬─────┘ └─────┬─────┘ └─────┬─────┘ └─────┬─────┘   │         │
│ │        │            │            │            │            │          │         │
│ │        ▼            ▼            ▼            ▼            │          │
│ │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐        │          │
│ │  │Spawn   │  │Spawn   │  │Modify   │  │Spawn   │        │          │
│ │  │process │  │process │  │hosts   │  │script  │        │          │
│ │  │with    │  │with    │  │file    │  │with    │        │          │
│ │  │command │  │app     │  │file    │  │interp. │        │          │
│ │  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘        │          │
│ │       │            │            │            │            │          │
│ │       └────────────┴────────────┴────────────┴──────────┐   │         │
│ │                                               │            │         │
│ │                    ┌─────────────┐           │            │         │
│ │                    │  Wait for  │◄───────────┘            │         │
│ │                    ��  process   │                        │         │
│ │                    └─────────────┘                        │         │
│ │                         │                                 │         │
│ │                         ▼                                 │         │
│ │                    ┌──────────┐                          │         │
│ │                    │ Capture   │                          │         │
│ │                    │ output    │                          │         │
│ │                    │ and exit  │                          │         │
│ │                    │ code     │                          │         │
│ │                    └──────────┘                          │         │
│ │                                                               │         │
│ └────────────────────────────────────────────────────────────────┘  │
│                     │                                                      │
│                     ▼                                                      │
│ PHASE 4: RESULT PROCESSING                                                  │
│ ┌────────────────────────────────────────────────────────────────────────┐  │
│ │                                                               │         │
│ │ IF exitCode = 0                                                 │         │
│ │     │                                                         │         │
│ │     ▼                                                         │         │
│ │ ┌─────────────────────────────────────────────────────────────┐ │         │
│ │ │ SUCCESS                                                     │ │         │
│ │ │  - Format result                                            │ │         │
│ │ │  - Log success                                              │ │         │
│ │ │  - Return success result                                    │ │         │
│ │ └─────────────────────────────────────────────────────────────┘ │         │
│ │                                                               │         │
│ │     ┌─────────┐                                                │         │
│ │     ▼         ▼                                                │         │
│ │  ELSE        exitCode ≠ 0                                          │         │
│ │     │          │                                                 │         │
│ │     ▼          ▼                                                 │         │
│ │ ┌──────────┐ ┌──────────────────────────────────────────────┐ │         │
│ │ │Return    │ │ ERROR                                         │ │         │
│ │ │success   │ │  - Format error message                       │ │         │
│ │ │result    │ │  - Log error with stack                        │ │         │
│ │ └──────────┘ │  - Return error result                        │ │         │
│ │              └─��─��──────────────────────────────────────────┘ │         │
│ │                                                               │         │
│ └────────────────────────────────────────────────────────────────┘  │
│                                                                               │
│ END                                                                        │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Error Handling Flows

### 3.1 Error Recovery Flow

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                        ERROR RECOVERY FLOW                                   │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│ ERROR DETECTED                                                                │
│ │                                                                             │
│ ▼                                                                             │
│ ┌──────────────────────────┐                                                  │
│ │ Determine error type    │                                                  │
│ │ - Validation Error    │                                                  │
│ │ - Execution Error     │                                                  │
│ │ - System Error       │                                                  │
│ │ - Internal Error     │                                                  │
│ └────────────┬───────────┘                                                  │
│              │                                                              │
│    ┌─────────┼─────────┐                                                    │
│    │         │         │                                                    │
│    ▼         ▼         ▼                                                    │
│ ┌──────┐ ┌──────┐ ┌────────┐                                                │
│ │Valid │ │Exec  │ │System  │                                                 │
│ │ Error│ │Error│ │Error   │                                                 │
│ └──┬───┘ └──┬───┘ └───┬────┘                                                 │
│    │        │        │                                                      │
│    ▼        ▼        ▼                                                      │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                          │
│ │Validation   │ │Execution   │ │System       │                          │
│ │Error Dialog │ │Error Dialog│ │Error Dialog ���                          │
│ └──────┬──────┘ └──────┬──────┘ └──────┬──────┘                          │
│        │               │               │                                  │
│        ▼               ▼               ▼                                  │
│ ┌───────────┐  ┌───────────┐  ┌────────────┐                            │
│ │Show error │  │Show error │  │Suggest    │                            │
│ │message   │  │details   │  │restart    │                            │
│ │inline    │  │in dialog │  │app        │                            │
│ └─────┬─────┘ └─────┬─────┘ └─────┬──────┘                            │
│      │             │             │                                     │
│      ▼             ▼             ▼                                     │
│ ┌───────────┐  ┌───────────┐  ┌────────────┐                            │
│ │Highlight  │  │Offer retry│  │Log error   │                            │
│ │field red  │  │button    │  │and exit    │                            │
│ └─────┬─────┘ └─────┬─────┘ └─────┬─────┘                             │
│      │             │             │                                     │
│      │       ┌─────┴─────┐       │                                     │
│      │       ▼           ▼     │                                     │
│      │    ┌──────┐  ┌────────┐│                                     │
│      │    │Retry │  │Close   │ │                                     │
│      │    └──────┘  └────────┘│                                     │
│      │                        │                                     │
│      └────────┬─────────────┘                                     │
│               ▼                                                   │
│          USER ACTION                                            │
│               │                                                   │
│               ▼                                                   │
│     Return to previous state                                    │
│                                                                               │
│ END                                                                        │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 IPC Error Flow

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                        IPC ERROR FLOW                                      │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│ IPC ERROR                                                                  │
│  │                                                                            │
│  ▼                                                                            │
│ ┌─────────────────────────────────────┐                                      │
│ │ Identify error type                 │
│ └───────────────┬─────────────────────┘                                      │
│                 │                                                              │
│      ┌──────────┼──────────┐                                                   │
│      ▼          ▼          ▼                                                   │
│  ┌────────┐ ┌────────┐ ┌─────────┐                                             │
│  │Timeout │ │ Channel │ │ Process │                                             │
│  │Error   │ │Error    │ │Crash    │                                             │
│  └───┬────┘ └───┬────┘ └────┬─────┘                                             │
│       │          │           │                                                    │
│       ▼          ▼           ▼                                                    │
│  ┌─────────┐ ┌─────────┐ ┌────────────────┐                                   │
│  │Retry   │ │Show     │ │Show error      │                                   │
│  │(3x)    │ │channel  │ │dialog         │                                   │
│  │backoff │ │error   │ │ - Log details  │                                   │
│  └────┬───┘ └────┬───┘ │ - Provide     │                                   │
│       │          │      │   support     │                                   │
│       │          │      │   contact    │                                   │
│       ▼          ▼      └───────┬──────┘                                   │
│  ┌──────────┐┌─────────┐       │                                          │
│  │Continue  ││Close    │       │                                          │
│  │or abort  ││channel  │       │                                          │
│  └──────────┘└─────────┘       │                                          │
│                                │                                          │
│                                ▼                                          │
│                        END                                                   │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Background Processes

### 4.1 System Tray Process

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                      SYSTEM TRAY PROCESS                                     │
├────────────────────────────��─��───────────────────────────────────────────────┤
│                                                                               │
│ TRAY ICON LIFECYCLE                                                          │
│ ══════════════════════════                                                    │
│                                                                              │
│ APP START ──► SHOW TRAY ICON ──► TRAY MENU CLICKED ──► QUIT                  │
│                  │                  │                  │                     │
│                  ▼                  ▼                  ▼                     │
│              ┌────────┐       ┌────────┐         ┌────────┐                │
│              │ Normal │       │ Menu   │         │ Quit   │                │
│              │ Icon  │       │ Open  │         │ App   │                 │
│              └────────┘       └────────┘         └────────┘                │
│                  │                                                       │
│          ┌───────┼───────┐                                                │
│          ▼       ▼       ▼                                                │
│      ┌────────┐ ┌────────┐ ┌──────────┐                                 │
│      │Executing│ │ Success│ │  Error  │                                 │
│      │(spinning│ │(green) │ │  (red)  │                                 │
│      └────────┘ └────────┘ └──────────┘                                 │
│                                                                              │
│ TRAY MENU ACTIONS                                                            │
│ ══════════════════                                                           │
│                                                                              │
│ [Show Window] ──► Window.show(), Window.focus()                            │
│ [Quick Actions >] ──► Submenu with actions executable directly           │
│ [Settings] ──► Open settings dialog                                         │
│ [Quit] ──► app.quit()                                                       │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 4.2 File Watcher Process (Future)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                      FILE WATCHER PROCESS                                    │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│ CONFIG FILE WATCHING                                                         │
│ ═════════════════════════                                                    │
│                                                                              │
│ START                                                                         │
│  │                                                                             │
│  ▼                                                                             │
│ ┌──────────────────────────────────────────────┐                           │
│ │ Initialize file watcher                     │                           │
│ │ - Watch: %APPDATA%/QuickForge/actions.json  │                           │
│ │ - Debounce: 1000ms                          │                           │
│ │ - Deep watch: false                         │                           │
│ └──────────────────────────────────────────────┘                           │
│                          │                                                 │
│                          ▼                                                 │
│                     WATCHING                                                 │
│                          │                                                 │
│              ┌───────────┼───────────┐                                     │
│              ▼           ▼           ▼                                     │
│          ┌────────┐ ┌────────┐ ┌────────┐                                │
│          │ Create │ │ Modify │ │ Delete │                                │
│          └───┬─────┘ └───┬─────┘ └───┬─────┘                                │
│              │           │           │                                        │
│              ▼           ▼           ▼                                        │
│        ┌──────────┐ ┌──────────┐ ┌──────────┐                            │
│        │ Load new │ │Validate  │ │Use       │                            │
│        │ config  │ │and merge │ │fallback  │                            │
│        │         │ │if valid  │ │config    │                            │
│        │         │ │         │ │         │                            │
│        │         │ │         │ │         │                            │
│        └─────────┘ └─────────┘ └─────────┘                               │
│                            │                                               │
│                            ▼                                               │
│                       WATCHING                                               │
│                                                                              │
│ END                                                                         │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Installation & Setup Flows

### 5.1 First Run Flow

```
┌────────────────────────────────────────────────────────────────────────��─��───┐
│                        FIRST RUN FLOW                                       │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│ FIRST RUN DETECTED                                                           │
│  │                                                                             │
│  ▼                                                                             │
│ ┌──────────────────────────────────────────────┐                           │
│ │ Create app data directory                     │                           │
│ │ %APPDATA%/QuickForge/                       │                           │
│ └──────────────────────────────────────────────┘                           │
│                          │                                                 │
│                          ▼                                                 │
│ ┌──────────────────────────────────────────────┐                           │
│ │ Create default settings                      │                           │
│ │ settings.json                              │                           │
│ │ - Default values                           │                           │
│ │ - First run flag: true                    │                           │
│ └──────────────────────────────────────────────┘                           │
│                          │                                                 │
│                          ▼                                                 │
│ ┌──────────────────────────────────────────────┐                           │
│ │ Load bundled actions                        │                           │
│ │ - Read actions.json                        │                           │
│ │ - Validate                               │                           │
│ └──────────────────────────────────────────────┘                           │
│                          │                                                 │
│                          ▼                                                 │
│ ┌──────────────────────────────────────────────┐                           │
│ │ Show welcome message (if not first run)      │                           │
│ │ - Quick tutorial                          │                           │
│ │ - Highlight key features                 │                           │
│ └──────────────────────────────────────────────┘                           │
│                          │                                                 │
│                          ▼                                                 │
│ ┌──────────────────────────────────────────────┐                           │
│ │ Normal operation                          │                           │
│ │ - Mark first run complete                │                           │
│ └──────────────────────────────────────────────┘                           │
│                                                                               │
│ END                                                                        │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. State Machines

### 6.1 Application State Machine

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                    APPLICATION STATE MACHINE                                │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│                              ┌─────────┐                                     │
│                              │CREATING│                                     │
│                              │   (0)  │                                     │
│                              └──┬──────┘                                     │
│                                 │                                            │
│                                 ▼ SUCCEEDS                                   │
│                              ┌─────────┐                                     │
│                              │STARTING│ (1)                                  │
│                          ┌───┤       │───┐                                │
│                          │   └──┬────┘   │                                │
│                          │      │          │    FAILS                       │
│                          │      ▼          │    (MAX 3)                     │
│                          │   ┌─────────┐   │   ┌─────────┐                  │
│                          ├──│  READY  │◄──┘──│ CRASHED │                  │
│                          │   │  (2)   │      │  (10)  │               │
│                          │   └──┬──────┘      └──┬──────┘               │
│                          │      │                  │                        │
│             ┌─────────────┼──────┼──────────────────┼────────────────────┐   │
│             │             │      │                  │                    │   │
│             │      ┌──────┴─────┐       ┌─────────┴────────┐          │   │
│             │      ▼            ▼       ▼                  ▼          │   │
│             │   ┌──────┐    ┌──────┐  ┌──────┐        ┌──────┐    │   │
│             │   │ERROR │    │BUSY  │  │PAUSED│        │STOPPED│    │   │
│             │   │ (3)  │    │ (4)  │  │ (6)  │        │ (7)  │    │   │
│             │   └──┬───┘    └──┬───┘  └──┬───┘        └──┬───┘    │   │
│             │      │            │         │                │         │   │
│             │      │            │         │                │         │   │
│             │      ▼            ▼         │                │         │   │
│             │   ┌──────┐    ┌──────┐     │                │         │   │
│             │   │READY │    │READY │     │                │         │   │
│             │   │      │    │      │     │                │         │   │
│             │   └──────┘    └──────┘     │                │         │   │
│             │                            │                │         │   │
│             │                            ▼                │         │   │
│             │                         ┌─────────┐         │         │   │
│             │                         │QUITTING │─────────┼─────────┘   │
│             │                         │  (8)   │         │             │
│             │                         └──┬──────┘         │           │
│             │                            │                  │           │
│             │                            ▼                  │           │
│             │                         ┌─────────┐         │           │
│             └────────────────────────│QUITTED │◄────────┘           │
│                                      │  (99)  │                    │
│                                      └─────────┘                    │
│                                                                               │
│ STATE DESCRIPTIONS                                                            │
│ ══════════════════                                                           │
│                                                                              │
│ 0  CREATING   - Application instance being created                           │
│ 1  STARTING   - Initializing, loading config                                  │
│ 2  READY      - Idle, waiting for user input                                  │
│ 3  ERROR      - Error state, recovering                                       │
│ 4  BUSY       - Executing action                                             │
│ 5  -          - (reserved)                                                 │
│ 6  PAUSED     - Minimized to tray                                          │
│ 7  STOPPED    - Process stopped                                             │
│ 8  QUITTING   - Cleanup in progress                                         │
│ 99 QUITTED   - Application terminated                                      │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 6.2 Action Button State Machine

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                    ACTION BUTTON STATE MACHINE                             │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│                              ┌───────────┐                                  │
│                              │  IDLE (0) │                                  │
│                              └─────┬─────┘                                  │
│                                    │                                        │
│                                    ▼  Click                               │
│                              ┌───────────────┐                               │
│                              │ CONFIRMING   │                              │
│                              │    (1)      │                              │
│                              │  (if admin) │                              │
│                              └──────┬──────┘                              │
│                                     │  Confirm / No Admin                 │
│                                     ▼                                       │
│                              ┌───────────┐                                  │
│                              │EXECUTING  │                                  │
│                              │   (2)     │                                  │
│                              └─────┬─────┘                                  │
│                                    │                                        │
│        ┌──────────────────────────┼──────────────────────────┐             │
│        ▼                          ▼                          ▼               │
│  ┌───────────┐             ┌───────────┐              ┌───────────┐        │
│  │ EXECUTED  │             │  SUCCESS  │              │  ERROR    │        │
│  │   (3)    │             │   (4)     │              │   (5)     │        │
│  └─────┬─────┘             └─────┬─────┘              └─────┬─────┘        │
│       │                          │                          │                │
│       │                          │                          │                │
│       │                          │                          ▼                │
│       │                          │                    ┌───────────┐           │
│       │                          │                    │IDLE (0)  │◄─────────┘
│       │                          │                    └───────────┘           │
│       │                          │                          │                │
│       │        ┌────────────────┴───────────┐          │                │
│       │        │                            │          │                │
│       │        ▼                            ▼          ▼                │
│       │  ┌───────────┐                ┌───────────┐ ┌───────────┐        ��
��       └──►│  IDLE (0) │◄───────────────│  IDLE (0) ││RETRYING  │        │
│            └───────────┘                └───────────┘│    (2)   │        │
│                                                  └───────────┘        │
│                                                                               │
│ STATE DESCRIPTIONS                                                          │
│ ══════════════════                                                           │
│                                                                              │
│ 0  IDLE       - Button ready, waiting for click                            │
│ 1  CONFIRMING- Admin confirmation dialog shown                              │
│ 2  EXECUTING - Action in progress, spinner shown                            │
│ 3  EXECUTED  - Transition state after execution                            │
│ 4  SUCCESS  - Success feedback, green overlay                               │
│ 5  ERROR    - Error feedback, red overlay, error dialog                   │
│                                                                               │
│ STATE METRICS                                                                │
│ ═════════════════                                                            │
│                                                                              │
│ IDLE►EXECUTING:                                                              │
│   - Duration: N/A (user click)                                              │
│   - Next: EXECUTING                                                          │
│                                                                               │
│ EXECUTING►SUCCESS:                                                           │
│   - Duration: action execution time                                         │
│   - Next: 4 (SUCCESS), then 0 (IDLE after 2s)                               │
│                                                                               │
│ EXECUTING►ERROR:                                                             │
│   - Duration: action execution time                                          │
│   - Next: 5 (ERROR), then 0 (IDLE after dialog dismiss)                     │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. Logging Flows

### 7.1 Logging Levels

```
LOGGING FLOW
════════════════════════════════════════════════════════════════════════════════════

LEVEL: DEBUG
────────────
Purpose:   Detailed development information
Triggered: --dev flag or development mode
Logged:    - Function entry/exit
          - Variable values (limited)
          - IPC messages
          - Performance metrics

LEVEL: INFO
────────────
Purpose:   Normal operation information
Triggered: Always in development, optionally in production
Logged:    - Action execution started
          - Action execution completed
          - Settings changed
          - Configuration loaded

LEVEL: WARN
────────────
Purpose:   Potential issues, non-critical failures
Triggered: When issues detected
Logged:    - Deprecated API usage
          - Configuration warnings
          - Permission denials
          - Feature deprecations

LEVEL: ERROR
────────────
Purpose:   Critical failures
Triggered: Always
Logged:    - Action execution failures
          - Uncaught exceptions
          - Process crashes
          - File system errors
```

---

## 8. Data Persistence Flows

### 8.1 Settings Persistence

```
DATA PERSISTENCE FLOW
════════════════════════════════════════════════════════════════════════════════════

SETTINGS STRUCTURE
─────────────────
{
  "version": "1.0",
  "theme": "dark",
  "minimizeToTray": true,
  "showNotifications": true,
  "defaultAdminMode": false,
  "gridColumns": 3,
  "startMinimized": false,
  "alwaysOnTop": false,
  "lastSync": "2024-01-15T10:30:00Z"
}

WRITE FLOW
──────────
1. Load existing settings (if any)
2. Merge with new settings
3. Write to temp file
4. Atomic rename to target
5. Log success

READ FLOW
────────
1. Check cache (valid for 5 minutes)
2. If empty/exired: read file
3. Parse JSON
4. Return to caller
5. Cache result
```

---

This concludes the Workflows & Processes documentation. For detailed architecture information, see [Architecture Documentation](architecture.md) and [System Design](system-design.md).
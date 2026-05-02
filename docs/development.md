# QuickForge - Development Guide

## Document Overview

This document provides comprehensive development guidance for QuickForge, covering environment setup, coding standards, testing procedures, build processes, and contribution guidelines. It serves as the primary reference for developers working on the project.

---

## 1. Development Environment

### 1.1 Prerequisites

Before setting up the development environment, ensure you have the following installed:

| Requirement | Version | Notes |
|-------------|---------|-------|
| Node.js | 18.x LTS or higher | Required for development |
| npm | 9.x or higher | Comes with Node.js |
| Git | 2.x or higher | Version control |
| Windows | 10/11 | Primary dev platform |
| Visual Studio Code | Latest | Recommended IDE |

#### Node.js Installation

```bash
# Using nvm (recommended)
nvm install 18
nvm use 18

# Verify installation
node --version  # Should output v18.x.x
npm --version  # Should output 9.x.x
```

### 1.2 Repository Setup

Clone the repository and install dependencies:

```bash
# Clone the repository
git clone https://github.com/yourusername/quickforge.git
cd quickforge

# Install dependencies
npm install

# Verify installation
npm run dev
```

### 1.3 Project Structure

```
quickforge/
├── src/
│   ├── main/                     # Electron main process
│   │   ├── index.ts             # Entry point
│   │   ├── ipc/
│   │   │   ├── handlers.ts      # IPC message handlers
│   │   │   └── channels.ts    # IPC channel definitions
│   │   ├── actions/
│   │   │   ├── executor.ts    # Action executor coordinator
│   │   │   ├── CommandExecutor.ts
│   │   │   ├── AppExecutor.ts
│   │   │   ├── HostsExecutor.ts
│   │   │   └── ScriptExecutor.ts
│   │   ├── config/
│   │   │   ├── loader.ts
│   │   │   ├── validator.ts
│   │   │   └── resolver.ts
│   │   ├── security/
│   │   │   ├── elevation.ts
│   │   │   └── sanitization.ts
│   │   ├── storage/
│   │   │   ├── settings.ts
│   │   │   └── logs.ts
│   │   └── utils/
│   │       └── logger.ts
│   │
│   ├── renderer/                # React application
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── TitleBar.tsx
│   │   │   │   ├── ActionGrid.tsx
│   │   │   │   └── StatusBar.tsx
│   │   │   ├── actions/
│   │   │   │   ├── ActionButton.tsx
│   │   │   │   ├── ActionIcon.tsx
│   │   │   │   └── ActionBadge.tsx
│   │   │   └── modals/
│   │   │       ├── ConfirmDialog.tsx
│   │   │       ├── ErrorDialog.tsx
│   │   │       └── SettingsDialog.tsx
│   │   ├── hooks/
│   │   │   ├── useActions.ts
│   │   │   ├── useActionExecution.ts
│   │   │   ├── useSettings.ts
│   │   │   └── useIPC.ts
│   │   ├── context/
│   │   │   ├── ActionContext.tsx
│   │   │   └── IPCContext.tsx
│   │   └── styles/
│   │       ├── index.css
│   │       └── animations.css
│   │
│   └── preload/                 # Preload scripts
│       └── index.ts            # Context bridge
│
├── config/                      # Configuration files
│   ├── actions.json           # Default actions
│   └── settings.json        # Default settings
│
├── public/                     # Static assets
│   └── icons/              # Application icons
│
├── docs/                      # Documentation
│   ├── architecture.md
│   ├── system-design.md
│   ├── design-decisions.md
│   ├── workflow.md
│   └── quick-actions.md
│
├── electron.vite.config.ts    # Vite configuration
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── .eslintrc.json
```

---

## 2. Running the Application

### 2.1 Development Mode

Start the application in development mode:

```bash
# Development mode with hot reload
npm run dev

# Development mode with debugging
npm run dev:debug
```

The application will start with:
- Hot module replacement enabled
- Source maps for debugging
- Expanded logging output

### 2.2 Production Build

Build for production:

```bash
# Build the application
npm run build

# Package as Windows executable
npm run package

# Package for all platforms
npm run package:all
```

### 2.3 Testing

Run tests:

```bash
# Run unit tests
npm run test

# Run tests with coverage
npm run test:coverage

# Run end-to-end tests
npm run e2e
```

---

## 3. Coding Standards

### 3.1 TypeScript Guidelines

#### Type Usage

```typescript
// ✅ Good: Explicit types for functions
function executeAction(id: string, config: ActionConfig): Promise<ActionResult> {
  // ...
}

// ❌ Bad: Implicit any
function executeAction(id, config) {
  // ...
}

// ✅ Good: Interface for objects
interface ActionButtonProps {
  action: Action;
  onClick: (id: string) => void;
}

// ✅ Good: Type for unions
type ActionType = 'command' | 'app' | 'hosts' | 'script';
```

#### Null Handling

```typescript
// ✅ Good: Optional chaining and nullish coalescing
const actionName = action?.name ?? 'Unknown';

// ✅ Good: Type guards
function isAction(obj: unknown): obj is Action {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'type' in obj
  );
}

// ❌ Bad: Non-null assertion
const actionName = action!.name;
```

### 3.2 React Guidelines

#### Component Structure

```typescript
// ✅ Good: Functional component with explicit props
interface ActionButtonProps {
  action: Action;
  onClick: (id: string) => void;
  disabled?: boolean;
}

export function ActionButton({ action, onClick, disabled = false }: ActionButtonProps) {
  const [isExecuting, setIsExecuting] = useState(false);

  const handleClick = useCallback(() => {
    if (!disabled && !isExecuting) {
      setIsExecuting(true);
      onClick(action.id);
    }
  }, [action.id, disabled, isExecuting, onClick]);

  return (
    <button
      className="action-button"
      onClick={handleClick}
      disabled={disabled || isExecuting}
    >
      {isExecuting ? <Spinner /> : action.name}
    </button>
  );
}
```

#### Hooks Usage

```typescript
// ✅ Good: Custom hooks for complex logic
function useActionExecution(actionId: string) {
  const [state, setState] = useState<ActionState>('idle');
  const ipc = useIPC();

  const execute = useCallback(async () => {
    setState('executing');
    try {
      await ipc.invoke('action:execute', { id: actionId });
      setState('success');
    } catch {
      setState('error');
    }
  }, [actionId, ipc]);

  return { state, execute };
}

// ✅ Good: Memoize expensive computations
const sortedActions = useMemo(() => {
  return actions.sort((a, b) => a.name.localeCompare(b.name));
}, [actions]);
```

### 3.3 File Naming

| File Type | Naming Convention | Example |
|----------|------------------|---------|
| Components | PascalCase | `ActionButton.tsx` |
| Hooks | camelCase with use prefix | `useActions.ts` |
| Utilities | camelCase | `logger.ts` |
| Types | PascalCase | `types.ts` |
| Config | camelCase | `config.ts` |
| Styles | kebab-case | `button-styles.css` |

### 3.4 Imports

```typescript
// ✅ Good: Organized imports
// 1. Built-in Node.js
import path from 'path';
import fs from 'fs';

// 2. External packages
import { spawn } from 'child_process';
import { useState, useCallback } from 'react';

// 3. Internal modules (absolute)
import { ActionExecutor } from '@main/actions/executor';
import { useIPC } from '@renderer/hooks/useIPC';

// 4. Relative imports (when absolute not possible)
import { logger } from '../utils/logger';

// ❌ Bad: Unorganized imports
import { useState } from 'react';
import fs from 'fs';
import path from 'path';
import { ActionExecutor } from '@main/actions/executor';
```

### 3.5 Error Handling

```typescript
// ✅ Good: Typed error handling
class ActionExecutionError extends Error {
  constructor(
    message: string,
    public readonly actionId: string,
    public readonly code: string
  ) {
    super(message);
    this.name = 'ActionExecutionError';
  }
}

async function executeAction(id: string): Promise<Result> {
  try {
    return await executor.run(id);
  } catch (error) {
    if (error instanceof ActionExecutionError) {
      logger.error(`Action ${id} failed: ${error.message}`, { code: error.code });
      throw error;
    }
    // Handle unknown errors
    logger.error(`Unexpected error: ${error}`);
    throw new ActionExecutionError(id, 'UNKNOWN');
  }
}
```

---

## 4. Testing Guidelines

### 4.1 Unit Tests

Create tests in the same directory as the code being tested:

```
src/
├── actions/
│   ├── executor.ts
│   └── executor.test.ts
```

#### Test Structure

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ActionExecutor } from './executor';

describe('ActionExecutor', () => {
  let executor: ActionExecutor;

  beforeEach(() => {
    executor = new ActionExecutor();
  });

  describe('execute', () => {
    it('should execute command action', async () => {
      const result = await executor.execute({
        id: 'test',
        type: 'command',
        config: { command: 'echo "test"' }
      });

      expect(result.success).toBe(true);
      expect(result.stdout).toContain('test');
    });

    it('should throw on invalid action', async () => {
      await expect(executor.execute({ id: 'invalid' })).rejects.toThrow();
    });
  });
});
```

### 4.2 Integration Tests

```typescript
import { test, expect } from '@playwright/test';

test('execute action from UI', async ({ page }) => {
  // Navigate to app
  await page.goto('/');

  // Click action button
  await page.click('[data-action-id="flush-dns"]');

  // Verify execution
  const status = await page.textContent('[data-status]');
  expect(status).toBe('Success');
});
```

### 4.3 Test Coverage

Run coverage:

```bash
npm run test:coverage
```

Coverage targets:

| Type | Target |
|------|--------|
| Statements | > 70% |
| Branches | > 60% |
| Functions | > 70% |
| Lines | > 70% |

---

## 5. Building & Distribution

### 5.1 Build Commands

```bash
# Development build (faster, not optimized)
npm run build:dev

# Production build (optimized)
npm run build

# Package for Windows
npm run package:win

# Package for macOS
npm run package:mac

# Package for all platforms
npm run package:all
```

### 5.2 Build Configuration

Configure packaging in `electron-builder.yml`:

```yaml
appId: com.quickforge.app
productName: QuickForge
copyright: Copyright © 2024

directories:
  output: dist
  buildResources: build

files:
  - out/**/*
  - package.json

win:
  target:
    - target: nsis
      arch:
        - x64
  artifactName: ${productName}-Setup-${version}.${ext}

nsis:
  oneClick: false
  allowToChangeInstallationDirectory: true
  createDesktopShortcut: true
  createStartMenuShortcut: true
```

### 5.3 Code Signing

For Windows distribution:

```bash
# Set environment variables
export WIN_CERTIFICATE_FILE="/path/to/certificate.pfx"
export WIN_CERTIFICATE_PASSWORD="password"

# Build with signing
npm run package:win
```

---

## 6. Debugging

### 6.1 Debugging Main Process

Start with debugging enabled:

```bash
# Using VS Code
npm run dev:debug

# Attach to process
# In VS Code: Debug > Attach to Node Process
```

### 6.2 Logging

Enable debug logging:

```typescript
// In main process
import { logger } from '@main/utils/logger';

logger.debug('Action executed', { id: action.id, duration });
```

### 6.3 Error Tracking

Log errors with context:

```typescript
try {
  await executeAction(id);
} catch (error) {
  logger.error('Action execution failed', {
    actionId: id,
    error: error.message,
    stack: error.stack
  });
  throw error;
}
```

---

## 7. Git Workflow

### 7.1 Branch Strategy

Create feature branches from `develop`:

```bash
# Update develop
git checkout develop
git pull origin develop

# Create feature branch
git checkout -b feature/new-action-type

# Work on feature
git add .
git commit -m "feat: add new action type"

# Push branch
git push -u origin feature/new-action-type
```

### 7.2 Commit Messages

Follow Conventional Commits:

```
<type>(<scope>): <description>

[body]

[footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance

Examples:

```bash
git commit -m "feat(actions): add hosts file modification action"
git commit -m "fix(executor): handle timeout on long-running commands"
git commit -m "docs(readme): update installation instructions"
```

### 7.3 Pull Requests

1. Update `develop` branch
2. Rebase your branch
3. Push and create PR
4. Request review
5. Address feedback
6. Merge when approved

---

## 8. Versioning

### 8.1 Semantic Versioning

Use npm version to bump versions:

```bash
# Patch version (bug fixes)
npm version patch

# Minor version (new features)
npm version minor

# Major version (breaking changes)
npm version major
```

### 8.2 Release Process

```bash
# Build and test
npm run build
npm run test

# Package
npm run package:win

# Create GitHub release
gh release create v1.0.0 --title "QuickForge v1.0.0" --notes "Release notes"

# Tag
git tag v1.0.0
git push --tags
```

---

## 9. Performance Optimization

### 9.1 Bundle Analysis

Analyze bundle size:

```bash
npm run build -- --analyze
```

### 9.2 Optimization Tips

| Technique | Implementation |
|----------|--------------|
| Lazy Loading | `React.lazy()` for modals |
| Code Splitting | Dynamic imports |
| Image Optimization | Use WebP format |
| Tree Shaking | ES modules |

---

## 10. Troubleshooting

### 10.1 Common Issues

#### Build Fails with "Module not found"

```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm install
```

#### Electron not starting

```bash
# Rebuild native modules
npm run rebuild

# Or with electron-rebuild
npx electron-rebuild
```

#### TypeScript errors

```bash
# Regenerate types
npm run typecheck:fix
```

### 10.2 Getting Help

- Check [GitHub Issues](https://github.com/yourusername/quickforge/issues)
- Review [Documentation](docs/)
- Ask in [Discussions](https://github.com/yourusername/quickforge/discussions)

---

This concludes the Development Guide. For architecture details, see [Architecture Documentation](architecture.md).
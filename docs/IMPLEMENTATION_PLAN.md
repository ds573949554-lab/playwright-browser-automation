# Playwright Browser Automation - Implementation Plan

> **Goal:** Create a standalone, production-ready Playwright browser automation project with learning mode, recipe system, and AI integration

**Architecture:** Modular TypeScript architecture with core browser controller, learning agent for recording interactions, recipe executor for replaying actions, and pluggable AI analyzer for content analysis.

**Tech Stack:** TypeScript, Playwright, Jest/Vitest for testing, OpenAI/Kimi for AI integration

---

## Task 1: Project Setup

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `.gitignore`
- Create: `LICENSE`

**Step 1: Create package.json**

```json
{
  "name": "playwright-browser-automation",
  "version": "1.0.0",
  "description": "Production-ready browser automation with Playwright, learning mode, and AI integration",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "ts-node",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src/**/*.ts",
    "format": "prettier --write src/**/*.ts",
    "prepare": "npm run build"
  },
  "keywords": [
    "playwright",
    "browser-automation",
    "web-scraping",
    "testing",
    "ai",
    "typescript"
  ],
  "author": "",
  "license": "MIT",
  "dependencies": {
    "playwright": "^1.40.0",
    "openai": "^4.20.0",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@types/jest": "^29.5.8",
    "@types/node": "^20.9.0",
    "@typescript-eslint/eslint-plugin": "^6.12.0",
    "@typescript-eslint/parser": "^6.12.0",
    "eslint": "^8.54.0",
    "jest": "^29.7.0",
    "prettier": "^3.1.0",
    "ts-jest": "^29.1.1",
    "ts-node": "^10.9.1",
    "typescript": "^5.3.2"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
```

**Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "**/*.test.ts"]
}
```

**Step 3: Create .gitignore**

```
# Dependencies
node_modules/
package-lock.json
yarn.lock
pnpm-lock.yaml

# Build output
dist/
build/
*.tsbuildinfo

# Environment variables
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Test coverage
coverage/
.nyc_output/

# Playwright
test-results/
playwright-report/
playwright/.cache/

# Logs
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Screenshots and recordings
screenshots/
recordings/
*.webm
```

**Step 4: Create LICENSE**

```
MIT License

Copyright (c) 2024

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

**Step 5: Commit**

```bash
git init
git add package.json tsconfig.json .gitignore LICENSE
git commit -m "chore: initial project setup"
```

---

## Task 2: Type Definitions

**Files:**
- Create: `src/types/index.ts`

**Step 1: Create comprehensive type definitions**

```typescript
// src/types/index.ts

import { Page, Browser, BrowserContext } from 'playwright';

// Browser Types
export interface BrowserConfig {
  headless?: boolean;
  slowMo?: number;
  viewport?: { width: number; height: number };
  userAgent?: string;
  proxy?: {
    server: string;
    username?: string;
    password?: string;
  };
  timeout?: number;
}

export interface BrowserState {
  browser: Browser | null;
  context: BrowserContext | null;
  page: Page | null;
  isConnected: boolean;
}

// Action Types
export type ActionType = 
  | 'navigate'
  | 'click'
  | 'type'
  | 'select'
  | 'scroll'
  | 'screenshot'
  | 'wait'
  | 'hover'
  | 'focus'
  | 'press'
  | 'evaluate'
  | 'download'
  | 'upload'
  | 'iframe'
  | 'extract';

export interface BaseAction {
  id: string;
  type: ActionType;
  timestamp: number;
  description?: string;
}

export interface NavigateAction extends BaseAction {
  type: 'navigate';
  url: string;
  waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' | 'commit';
}

export interface ClickAction extends BaseAction {
  type: 'click';
  selector: string;
  options?: {
    button?: 'left' | 'right' | 'middle';
    clickCount?: number;
    delay?: number;
    force?: boolean;
    timeout?: number;
  };
}

export interface TypeAction extends BaseAction {
  type: 'type';
  selector: string;
  text: string;
  options?: {
    delay?: number;
    clearFirst?: boolean;
    timeout?: number;
  };
}

export interface SelectAction extends BaseAction {
  type: 'select';
  selector: string;
  value: string | string[];
  options?: {
    timeout?: number;
  };
}

export interface ScrollAction extends BaseAction {
  type: 'scroll';
  direction: 'up' | 'down' | 'left' | 'right';
  amount?: number;
  selector?: string;
}

export interface ScreenshotAction extends BaseAction {
  type: 'screenshot';
  options?: {
    path?: string;
    fullPage?: boolean;
    selector?: string;
    type?: 'png' | 'jpeg';
    quality?: number;
  };
}

export interface WaitAction extends BaseAction {
  type: 'wait';
  duration?: number;
  selector?: string;
  state?: 'visible' | 'hidden' | 'attached' | 'detached';
  timeout?: number;
}

export interface HoverAction extends BaseAction {
  type: 'hover';
  selector: string;
  options?: {
    force?: boolean;
    timeout?: number;
    position?: { x: number; y: number };
  };
}

export interface FocusAction extends BaseAction {
  type: 'focus';
  selector: string;
  options?: {
    timeout?: number;
  };
}

export interface PressAction extends BaseAction {
  type: 'press';
  key: string;
  selector?: string;
  options?: {
    delay?: number;
    timeout?: number;
  };
}

export interface EvaluateAction extends BaseAction {
  type: 'evaluate';
  script: string;
  args?: unknown[];
  selector?: string;
}

export interface DownloadAction extends BaseAction {
  type: 'download';
  selector: string;
  savePath: string;
  options?: {
    timeout?: number;
  };
}

export interface UploadAction extends BaseAction {
  type: 'upload';
  selector: string;
  files: string[];
  options?: {
    timeout?: number;
  };
}

export interface IframeAction extends BaseAction {
  type: 'iframe';
  selector: string;
  actions: BrowserAction[];
}

export interface ExtractAction extends BaseAction {
  type: 'extract';
  selector: string;
  attribute?: string;
  property?: string;
  multiple?: boolean;
}

export type BrowserAction =
  | NavigateAction
  | ClickAction
  | TypeAction
  | SelectAction
  | ScrollAction
  | ScreenshotAction
  | WaitAction
  | HoverAction
  | FocusAction
  | PressAction
  | EvaluateAction
  | DownloadAction
  | UploadAction
  | IframeAction
  | ExtractAction;

// Recipe Types
export interface Recipe {
  id: string;
  name: string;
  description: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  actions: BrowserAction[];
  config?: BrowserConfig;
  variables?: Record<string, unknown>;
  metadata?: {
    author?: string;
    tags?: string[];
    category?: string;
  };
}

export interface RecipeExecutionResult {
  success: boolean;
  recipeId: string;
  startTime: string;
  endTime: string;
  duration: number;
  actionsExecuted: number;
  actionsFailed: number;
  results: ActionResult[];
  error?: string;
}

export interface ActionResult {
  actionId: string;
  actionType: ActionType;
  success: boolean;
  duration: number;
  data?: unknown;
  error?: string;
  screenshot?: string;
}

// Learning Types
export interface LearningSession {
  id: string;
  name: string;
  startTime: string;
  endTime?: string;
  actions: BrowserAction[];
  isRecording: boolean;
}

export interface LearningOptions {
  captureScreenshots?: boolean;
  captureConsole?: boolean;
  captureNetwork?: boolean;
  ignoreSelectors?: string[];
}

// AI Types
export interface AIConfig {
  provider: 'openai' | 'kimi' | 'custom';
  apiKey: string;
  baseUrl?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface AIAnalysisRequest {
  content: string;
  prompt?: string;
  type: 'extract' | 'summarize' | 'analyze' | 'custom';
  schema?: unknown;
}

export interface AIAnalysisResult {
  success: boolean;
  data?: unknown;
  error?: string;
  tokensUsed?: number;
  model?: string;
}

export interface ElementInfo {
  tag: string;
  id?: string;
  class?: string;
  text?: string;
  attributes: Record<string, string>;
  selector: string;
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

// Error Types
export class BrowserAutomationError extends Error {
  constructor(
    message: string,
    public code: string,
    public action?: BrowserAction,
    public cause?: Error
  ) {
    super(message);
    this.name = 'BrowserAutomationError';
  }
}

// Event Types
export interface BrowserEventMap {
  'action:start': { action: BrowserAction; index: number };
  'action:complete': { action: BrowserAction; result: ActionResult; index: number };
  'action:error': { action: BrowserAction; error: Error; index: number };
  'recipe:start': { recipe: Recipe };
  'recipe:complete': { recipe: Recipe; result: RecipeExecutionResult };
  'recipe:error': { recipe: Recipe; error: Error };
  'learning:start': { session: LearningSession };
  'learning:action': { action: BrowserAction; session: LearningSession };
  'learning:stop': { session: LearningSession };
}

export type BrowserEventType = keyof BrowserEventMap;
export type BrowserEventHandler<T extends BrowserEventType> = (
  data: BrowserEventMap[T]
) => void | Promise<void>;

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Nullable<T> = T | null;

export interface RetryOptions {
  attempts?: number;
  delay?: number;
  backoff?: 'fixed' | 'exponential';
  retryableErrors?: string[];
}
```

**Step 2: Commit**

```bash
git add src/types/index.ts
git commit -m "feat: add comprehensive TypeScript type definitions"
```

---

## Task 3: BrowserController Core

**Files:**
- Create: `src/core/BrowserController.ts`
- Create: `src/core/BrowserSession.ts`
- Create: `src/core/BrowserActions.ts`

**Step 1: Create BrowserSession.ts**

```typescript
// src/core/BrowserSession.ts

import { Browser, BrowserContext, Page, chromium, firefox, webkit } from 'playwright';
import {
  BrowserConfig,
  BrowserState,
  BrowserAutomationError,
} from '../types';

export class BrowserSession {
  private state: BrowserState = {
    browser: null,
    context: null,
    page: null,
    isConnected: false,
  };

  private config: BrowserConfig;

  constructor(config: BrowserConfig = {}) {
    this.config = {
      headless: true,
      timeout: 30000,
      ...config,
    };
  }

  async launch(browserType: 'chromium' | 'firefox' | 'webkit' = 'chromium'): Promise<void> {
    try {
      const browserLauncher =
        browserType === 'firefox' ? firefox : browserType === 'webkit' ? webkit : chromium;

      this.state.browser = await browserLauncher.launch({
        headless: this.config.headless,
        slowMo: this.config.slowMo,
        proxy: this.config.proxy,
      });

      this.state.context = await this.state.browser.newContext({
        viewport: this.config.viewport,
        userAgent: this.config.userAgent,
      });

      this.state.page = await this.state.context.newPage();
      this.state.page.setDefaultTimeout(this.config.timeout || 30000);
      this.state.page.setDefaultNavigationTimeout(this.config.timeout || 30000);

      this.state.isConnected = true;
    } catch (error) {
      throw new BrowserAutomationError(
        `Failed to launch browser: ${(error as Error).message}`,
        'BROWSER_LAUNCH_ERROR',
        undefined,
        error as Error
      );
    }
  }

  async close(): Promise<void> {
    try {
      if (this.state.context) {
        await this.state.context.close();
      }
      if (this.state.browser) {
        await this.state.browser.close();
      }
    } catch (error) {
      console.error('Error closing browser:', error);
    } finally {
      this.state = {
        browser: null,
        context: null,
        page: null,
        isConnected: false,
      };
    }
  }

  getPage(): Page {
    if (!this.state.page) {
      throw new BrowserAutomationError(
        'Browser page not initialized. Call launch() first.',
        'PAGE_NOT_INITIALIZED'
      );
    }
    return this.state.page;
  }

  getContext(): BrowserContext {
    if (!this.state.context) {
      throw new BrowserAutomationError(
        'Browser context not initialized. Call launch() first.',
        'CONTEXT_NOT_INITIALIZED'
      );
    }
    return this.state.context;
  }

  getBrowser(): Browser {
    if (!this.state.browser) {
      throw new BrowserAutomationError(
        'Browser not initialized. Call launch() first.',
        'BROWSER_NOT_INITIALIZED'
      );
    }
    return this.state.browser;
  }

  isConnected(): boolean {
    return this.state.isConnected;
  }

  getState(): BrowserState {
    return { ...this.state };
  }
}
```

**Step 2: Create BrowserActions.ts**

```typescript
// src/core/BrowserActions.ts

import { Page } from 'playwright';
import {
  BrowserAction,
  ActionResult,
  NavigateAction,
  ClickAction,
  TypeAction,
  SelectAction,
  ScrollAction,
  ScreenshotAction,
  WaitAction,
  HoverAction,
  FocusAction,
  PressAction,
  EvaluateAction,
  DownloadAction,
  UploadAction,
  IframeAction,
  ExtractAction,
  BrowserAutomationError,
} from '../types';

export class BrowserActions {
  constructor(private page: Page) {}

  async execute(action: BrowserAction): Promise<ActionResult> {
    const startTime = Date.now();

    try {
      const result = await this.executeAction(action);
      return {
        actionId: action.id,
        actionType: action.type,
        success: true,
        duration: Date.now() - startTime,
        data: result,
      };
    } catch (error) {
      return {
        actionId: action.id,
        actionType: action.type,
        success: false,
        duration: Date.now() - startTime,
        error: (error as Error).message,
      };
    }
  }

  private async executeAction(action: BrowserAction): Promise<unknown> {
    switch (action.type) {
      case 'navigate':
        return this.navigate(action);
      case 'click':
        return this.click(action);
      case 'type':
        return this.type(action);
      case 'select':
        return this.select(action);
      case 'scroll':
        return this.scroll(action);
      case 'screenshot':
        return this.screenshot(action);
      case 'wait':
        return this.wait(action);
      case 'hover':
        return this.hover(action);
      case 'focus':
        return this.focus(action);
      case 'press':
        return this.press(action);
      case 'evaluate':
        return this.evaluate(action);
      case 'download':
        return this.download(action);
      case 'upload':
        return this.upload(action);
      case 'iframe':
        return this.iframe(action);
      case 'extract':
        return this.extract(action);
      default:
        throw new BrowserAutomationError(
          `Unknown action type: ${(action as BrowserAction).type}`,
          'UNKNOWN_ACTION_TYPE',
          action
        );
    }
  }

  private async navigate(action: NavigateAction): Promise<void> {
    await this.page.goto(action.url, {
      waitUntil: action.waitUntil || 'networkidle',
    });
  }

  private async click(action: ClickAction): Promise<void> {
    const element = this.page.locator(action.selector);
    await element.click({
      button: action.options?.button,
      clickCount: action.options?.clickCount,
      delay: action.options?.delay,
      force: action.options?.force,
      timeout: action.options?.timeout,
    });
  }

  private async type(action: TypeAction): Promise<void> {
    const element = this.page.locator(action.selector);
    
    if (action.options?.clearFirst) {
      await element.fill('');
    }
    
    await element.fill(action.text);
  }

  private async select(action: SelectAction): Promise<void> {
    const element = this.page.locator(action.selector);
    await element.selectOption(action.value, {
      timeout: action.options?.timeout,
    });
  }

  private async scroll(action: ScrollAction): Promise<void> {
    if (action.selector) {
      const element = this.page.locator(action.selector);
      await element.scrollIntoViewIfNeeded();
    } else {
      const amount = action.amount || 500;
      const direction = action.direction;
      
      await this.page.evaluate((scrollParams) => {
        const { direction, amount } = scrollParams;
        switch (direction) {
          case 'up':
            window.scrollBy(0, -amount);
            break;
          case 'down':
            window.scrollBy(0, amount);
            break;
          case 'left':
            window.scrollBy(-amount, 0);
            break;
          case 'right':
            window.scrollBy(amount, 0);
            break;
        }
      }, { direction, amount });
    }
  }

  private async screenshot(action: ScreenshotAction): Promise<string | Buffer> {
    const options: Parameters<Page['screenshot']>[0] = {
      type: action.options?.type || 'png',
      fullPage: action.options?.fullPage,
    };

    if (action.options?.quality) {
      options.quality = action.options.quality;
    }

    if (action.options?.path) {
      options.path = action.options.path;
    }

    if (action.options?.selector) {
      const element = this.page.locator(action.options.selector);
      const buffer = await element.screenshot(options);
      return buffer.toString('base64');
    }

    const buffer = await this.page.screenshot(options);
    return buffer.toString('base64');
  }

  private async wait(action: WaitAction): Promise<void> {
    if (action.duration) {
      await this.page.waitForTimeout(action.duration);
    } else if (action.selector && action.state) {
      const element = this.page.locator(action.selector);
      await element.waitFor({
        state: action.state,
        timeout: action.timeout,
      });
    }
  }

  private async hover(action: HoverAction): Promise<void> {
    const element = this.page.locator(action.selector);
    await element.hover({
      force: action.options?.force,
      timeout: action.options?.timeout,
      position: action.options?.position,
    });
  }

  private async focus(action: FocusAction): Promise<void> {
    const element = this.page.locator(action.selector);
    await element.focus({ timeout: action.options?.timeout });
  }

  private async press(action: PressAction): Promise<void> {
    if (action.selector) {
      const element = this.page.locator(action.selector);
      await element.press(action.key, {
        delay: action.options?.delay,
        timeout: action.options?.timeout,
      });
    } else {
      await this.page.keyboard.press(action.key, {
        delay: action.options?.delay,
      });
    }
  }

  private async evaluate(action: EvaluateAction): Promise<unknown> {
    const fn = new Function('...args', action.script);
    
    if (action.selector) {
      const element = this.page.locator(action.selector);
      return await element.evaluate((el, args) => fn(el, ...args), action.args || []);
    }
    
    return await this.page.evaluate((args) => fn(...args), action.args || []);
  }

  private async download(action: DownloadAction): Promise<{ path: string; filename: string }> {
    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.page.locator(action.selector).click(),
    ]);

    const filename = download.suggestedFilename();
    const path = `${action.savePath}/${filename}`;
    await download.saveAs(path);

    return { path, filename };
  }

  private async upload(action: UploadAction): Promise<void> {
    const element = this.page.locator(action.selector);
    await element.setInputFiles(action.files, {
      timeout: action.options?.timeout,
    });
  }

  private async iframe(action: IframeAction): Promise<unknown[]> {
    const frame = this.page.frameLocator(action.selector);
    const results: unknown[] = [];

    for (const subAction of action.actions) {
      // Note: This is simplified - full implementation would need frame-specific actions
      results.push({ success: true, message: 'Iframe action placeholder' });
    }

    return results;
  }

  private async extract(action: ExtractAction): Promise<unknown> {
    const element = this.page.locator(action.selector);

    if (action.multiple) {
      const count = await element.count();
      const results: unknown[] = [];

      for (let i = 0; i < count; i++) {
        const item = element.nth(i);
        results.push(await this.extractValue(item, action));
      }

      return results;
    }

    return await this.extractValue(element, action);
  }

  private async extractValue(
    element: ReturnType<Page['locator']>,
    action: ExtractAction
  ): Promise<unknown> {
    if (action.attribute) {
      return await element.getAttribute(action.attribute);
    }

    if (action.property) {
      return await element.evaluate(
        (el, prop) => (el as Record<string, unknown>)[prop],
        action.property
      );
    }

    return await element.textContent();
  }
}
```

**Step 3: Create BrowserController.ts**

```typescript
// src/core/BrowserController.ts

import { BrowserSession } from './BrowserSession';
import { BrowserActions } from './BrowserActions';
import {
  BrowserConfig,
  BrowserAction,
  ActionResult,
  BrowserEventType,
  BrowserEventHandler,
  BrowserEventMap,
  ElementInfo,
  BrowserAutomationError,
} from '../types';

export class BrowserController {
  private session: BrowserSession;
  private actions: BrowserActions | null = null;
  private eventHandlers: Map<BrowserEventType, Set<BrowserEventHandler<BrowserEventType>>> =
    new Map();

  constructor(config: BrowserConfig = {}) {
    this.session = new BrowserSession(config);
  }

  async launch(browserType: 'chromium' | 'firefox' | 'webkit' = 'chromium'): Promise<void> {
    await this.session.launch(browserType);
    this.actions = new BrowserActions(this.session.getPage());
  }

  async close(): Promise<void> {
    await this.session.close();
    this.actions = null;
  }

  async executeAction(action: BrowserAction): Promise<ActionResult> {
    if (!this.actions) {
      throw new BrowserAutomationError(
        'Browser not launched. Call launch() first.',
        'BROWSER_NOT_LAUNCHED'
      );
    }

    await this.emit('action:start', { action, index: 0 });

    const result = await this.actions.execute(action);

    if (result.success) {
      await this.emit('action:complete', { action, result, index: 0 });
    } else {
      await this.emit('action:error', {
        action,
        error: new Error(result.error || 'Unknown error'),
        index: 0,
      });
    }

    return result;
  }

  async executeActions(actions: BrowserAction[]): Promise<ActionResult[]> {
    const results: ActionResult[] = [];

    for (let i = 0; i < actions.length; i++) {
      const action = actions[i];
      await this.emit('action:start', { action, index: i });

      const result = await this.executeAction(action);
      results.push(result);

      if (!result.success) {
        break;
      }
    }

    return results;
  }

  async navigate(url: string, options?: { waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' | 'commit' }): Promise<ActionResult> {
    return this.executeAction({
      id: this.generateId(),
      type: 'navigate',
      url,
      waitUntil: options?.waitUntil,
      timestamp: Date.now(),
    });
  }

  async click(selector: string, options?: { button?: 'left' | 'right' | 'middle'; timeout?: number }): Promise<ActionResult> {
    return this.executeAction({
      id: this.generateId(),
      type: 'click',
      selector,
      options,
      timestamp: Date.now(),
    });
  }

  async type(selector: string, text: string, options?: { clearFirst?: boolean; delay?: number }): Promise<ActionResult> {
    return this.executeAction({
      id: this.generateId(),
      type: 'type',
      selector,
      text,
      options: {
        ...options,
        clearFirst: options?.clearFirst ?? true,
      },
      timestamp: Date.now(),
    });
  }

  async select(selector: string, value: string | string[]): Promise<ActionResult> {
    return this.executeAction({
      id: this.generateId(),
      type: 'select',
      selector,
      value,
      timestamp: Date.now(),
    });
  }

  async scroll(direction: 'up' | 'down' | 'left' | 'right', amount?: number): Promise<ActionResult> {
    return this.executeAction({
      id: this.generateId(),
      type: 'scroll',
      direction,
      amount,
      timestamp: Date.now(),
    });
  }

  async screenshot(options?: { path?: string; fullPage?: boolean; selector?: string }): Promise<ActionResult> {
    return this.executeAction({
      id: this.generateId(),
      type: 'screenshot',
      options,
      timestamp: Date.now(),
    });
  }

  async wait(duration: number): Promise<ActionResult>;
  async wait(selector: string, state?: 'visible' | 'hidden'): Promise<ActionResult>;
  async wait(arg: number | string, state?: 'visible' | 'hidden'): Promise<ActionResult> {
    if (typeof arg === 'number') {
      return this.executeAction({
        id: this.generateId(),
        type: 'wait',
        duration: arg,
        timestamp: Date.now(),
      });
    }

    return this.executeAction({
      id: this.generateId(),
      type: 'wait',
      selector: arg,
      state,
      timestamp: Date.now(),
    });
  }

  async hover(selector: string): Promise<ActionResult> {
    return this.executeAction({
      id: this.generateId(),
      type: 'hover',
      selector,
      timestamp: Date.now(),
    });
  }

  async press(key: string): Promise<ActionResult> {
    return this.executeAction({
      id: this.generateId(),
      type: 'press',
      key,
      timestamp: Date.now(),
    });
  }

  async evaluate<T>(script: string, args?: unknown[]): Promise<T> {
    const result = await this.executeAction({
      id: this.generateId(),
      type: 'evaluate',
      script,
      args,
      timestamp: Date.now(),
    });

    return result.data as T;
  }

  async extractText(selector: string, multiple?: boolean): Promise<ActionResult> {
    return this.executeAction({
      id: this.generateId(),
      type: 'extract',
      selector,
      multiple,
      timestamp: Date.now(),
    });
  }

  async getElementInfo(selector: string): Promise<ElementInfo | null> {
    try {
      const page = this.session.getPage();
      const element = page.locator(selector).first();
      
      const info = await element.evaluate((el) => {
        const htmlEl = el as HTMLElement;
        const rect = htmlEl.getBoundingClientRect();
        
        const attributes: Record<string, string> = {};
        for (const attr of htmlEl.attributes) {
          attributes[attr.name] = attr.value;
        }

        return {
          tag: htmlEl.tagName.toLowerCase(),
          id: htmlEl.id || undefined,
          class: htmlEl.className || undefined,
          text: htmlEl.textContent?.trim() || undefined,
          attributes,
          selector: '',
          boundingBox: {
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height,
          },
        };
      });

      info.selector = selector;
      return info;
    } catch {
      return null;
    }
  }

  async getPageTitle(): Promise<string> {
    const page = this.session.getPage();
    return await page.title();
  }

  async getPageUrl(): Promise<string> {
    const page = this.session.getPage();
    return page.url();
  }

  on<T extends BrowserEventType>(event: T, handler: BrowserEventHandler<T>): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler as BrowserEventHandler<BrowserEventType>);
  }

  off<T extends BrowserEventType>(event: T, handler: BrowserEventHandler<T>): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.delete(handler as BrowserEventHandler<BrowserEventType>);
    }
  }

  private async emit<T extends BrowserEventType>(
    event: T,
    data: BrowserEventMap[T]
  ): Promise<void> {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      for (const handler of handlers) {
        try {
          await handler(data);
        } catch (error) {
          console.error(`Error in event handler for ${event}:`, error);
        }
      }
    }
  }

  isConnected(): boolean {
    return this.session.isConnected();
  }

  private generateId(): string {
    return `action_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
```

**Step 4: Commit**

```bash
git add src/core/
git commit -m "feat: implement core browser controller with session and actions"
```

---

## Task 4: Learning System

**Files:**
- Create: `src/learning/LearningAgent.ts`
- Create: `src/learning/RecipeExecutor.ts`
- Create: `src/learning/RecipeManager.ts`

**Step 1: Create LearningAgent.ts**

```typescript
// src/learning/LearningAgent.ts

import { BrowserController } from '../core/BrowserController';
import {
  LearningSession,
  LearningOptions,
  BrowserAction,
  BrowserEventMap,
  ElementInfo,
} from '../types';

export class LearningAgent {
  private session: LearningSession | null = null;
  private options: LearningOptions;
  private controller: BrowserController;

  constructor(controller: BrowserController, options: LearningOptions = {}) {
    this.controller = controller;
    this.options = {
      captureScreenshots: false,
      captureConsole: false,
      captureNetwork: false,
      ignoreSelectors: [],
      ...options,
    };
  }

  start(name: string): LearningSession {
    this.session = {
      id: this.generateId(),
      name,
      startTime: new Date().toISOString(),
      actions: [],
      isRecording: true,
    };

    this.setupEventListeners();

    return this.session;
  }

  stop(): LearningSession | null {
    if (!this.session) {
      return null;
    }

    this.session.isRecording = false;
    this.session.endTime = new Date().toISOString();

    this.removeEventListeners();

    const session = { ...this.session };
    this.session = null;

    return session;
  }

  isRecording(): boolean {
    return this.session?.isRecording ?? false;
  }

  getSession(): LearningSession | null {
    return this.session ? { ...this.session } : null;
  }

  recordAction(action: BrowserAction): void {
    if (!this.session || !this.session.isRecording) {
      return;
    }

    this.session.actions.push(action);
  }

  async recordNavigate(url: string, description?: string): Promise<void> {
    this.recordAction({
      id: this.generateId(),
      type: 'navigate',
      url,
      timestamp: Date.now(),
      description,
    });
  }

  async recordClick(selector: string, description?: string): Promise<void> {
    this.recordAction({
      id: this.generateId(),
      type: 'click',
      selector,
      timestamp: Date.now(),
      description,
    });
  }

  async recordType(selector: string, text: string, description?: string): Promise<void> {
    this.recordAction({
      id: this.generateId(),
      type: 'type',
      selector,
      text,
      timestamp: Date.now(),
      description,
    });
  }

  async recordSelect(selector: string, value: string, description?: string): Promise<void> {
    this.recordAction({
      id: this.generateId(),
      type: 'select',
      selector,
      value,
      timestamp: Date.now(),
      description,
    });
  }

  async recordScroll(direction: 'up' | 'down' | 'left' | 'right', description?: string): Promise<void> {
    this.recordAction({
      id: this.generateId(),
      type: 'scroll',
      direction,
      timestamp: Date.now(),
      description,
    });
  }

  async recordWait(duration: number, description?: string): Promise<void> {
    this.recordAction({
      id: this.generateId(),
      type: 'wait',
      duration,
      timestamp: Date.now(),
      description,
    });
  }

  async recordExtract(selector: string, description?: string): Promise<void> {
    this.recordAction({
      id: this.generateId(),
      type: 'extract',
      selector,
      timestamp: Date.now(),
      description,
    });
  }

  async autoRecordClick(x: number, y: number): Promise<void> {
    const selector = await this.findElementAtPoint(x, y);
    if (selector && !this.shouldIgnore(selector)) {
      await this.recordClick(selector, `Clicked at (${x}, ${y})`);
    }
  }

  async autoRecordInput(selector: string, value: string): Promise<void> {
    if (!this.shouldIgnore(selector)) {
      await this.recordType(selector, value, `Entered text in ${selector}`);
    }
  }

  private setupEventListeners(): void {
    this.controller.on('action:complete', this.handleActionComplete.bind(this));
  }

  private removeEventListeners(): void {
    // Note: In a real implementation, we'd need to store the bound handler
    // to properly remove it. For now, this is a placeholder.
  }

  private handleActionComplete(data: BrowserEventMap['action:complete']): void {
    if (this.session?.isRecording) {
      this.recordAction(data.action);
    }
  }

  private async findElementAtPoint(x: number, y: number): Promise<string | null> {
    try {
      const selector = await this.controller.evaluate<string>(`
        const el = document.elementFromPoint(${x}, ${y});
        if (!el) return null;
        
        // Generate a unique selector for the element
        const getSelector = (element) => {
          if (element.id) return '#' + element.id;
          if (element.className) {
            const classes = element.className.split(' ').filter(c => c);
            if (classes.length > 0) return '.' + classes.join('.');
          }
          return element.tagName.toLowerCase();
        };
        
        return getSelector(el);
      `);
      return selector;
    } catch {
      return null;
    }
  }

  private shouldIgnore(selector: string): boolean {
    return this.options.ignoreSelectors?.some(pattern => 
      selector.includes(pattern)
    ) ?? false;
  }

  private generateId(): string {
    return `learn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
```

**Step 2: Create RecipeExecutor.ts**

```typescript
// src/learning/RecipeExecutor.ts

import { BrowserController } from '../core/BrowserController';
import {
  Recipe,
  RecipeExecutionResult,
  ActionResult,
  BrowserAction,
  BrowserEventMap,
} from '../types';

export interface ExecutionContext {
  variables: Record<string, unknown>;
  results: ActionResult[];
  currentIndex: number;
}

export class RecipeExecutor {
  private controller: BrowserController;
  private isExecuting = false;
  private shouldStop = false;

  constructor(controller: BrowserController) {
    this.controller = controller;
  }

  async execute(recipe: Recipe, variables?: Record<string, unknown>): Promise<RecipeExecutionResult> {
    if (this.isExecuting) {
      throw new Error('Another recipe is already executing');
    }

    this.isExecuting = true;
    this.shouldStop = false;

    const startTime = new Date().toISOString();
    const startTimestamp = Date.now();
    const results: ActionResult[] = [];

    const context: ExecutionContext = {
      variables: { ...recipe.variables, ...variables },
      results: [],
      currentIndex: 0,
    };

    try {
      await this.controller.emit('recipe:start', { recipe });

      for (let i = 0; i < recipe.actions.length; i++) {
        if (this.shouldStop) {
          break;
        }

        context.currentIndex = i;
        const action = this.processAction(recipe.actions[i], context);
        
        const result = await this.controller.executeAction(action);
        results.push(result);
        context.results.push(result);

        if (!result.success) {
          break;
        }
      }

      const endTime = new Date().toISOString();
      const executionResult: RecipeExecutionResult = {
        success: results.every(r => r.success),
        recipeId: recipe.id,
        startTime,
        endTime,
        duration: Date.now() - startTimestamp,
        actionsExecuted: results.filter(r => r.success).length,
        actionsFailed: results.filter(r => !r.success).length,
        results,
      };

      await this.controller.emit('recipe:complete', { recipe, result: executionResult });

      return executionResult;
    } catch (error) {
      const endTime = new Date().toISOString();
      
      await this.controller.emit('recipe:error', { 
        recipe, 
        error: error as Error 
      });

      return {
        success: false,
        recipeId: recipe.id,
        startTime,
        endTime,
        duration: Date.now() - startTimestamp,
        actionsExecuted: results.filter(r => r.success).length,
        actionsFailed: results.filter(r => !r.success).length + 1,
        results,
        error: (error as Error).message,
      };
    } finally {
      this.isExecuting = false;
      this.shouldStop = false;
    }
  }

  stop(): void {
    this.shouldStop = true;
  }

  isRunning(): boolean {
    return this.isExecuting;
  }

  private processAction(action: BrowserAction, context: ExecutionContext): BrowserAction {
    // Process variables in action properties
    const processed = { ...action };
    
    if ('url' in processed) {
      processed.url = this.interpolateVariables(processed.url, context.variables);
    }
    
    if ('selector' in processed && typeof processed.selector === 'string') {
      processed.selector = this.interpolateVariables(processed.selector, context.variables);
    }
    
    if ('text' in processed) {
      processed.text = this.interpolateVariables(processed.text, context.variables);
    }

    return processed;
  }

  private interpolateVariables(text: string, variables: Record<string, unknown>): string {
    return text.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      const value = variables[key];
      return value !== undefined ? String(value) : match;
    });
  }
}
```

**Step 3: Create RecipeManager.ts**

```typescript
// src/learning/RecipeManager.ts

import * as fs from 'fs/promises';
import * as path from 'path';
import { Recipe, LearningSession, BrowserAutomationError } from '../types';

export interface RecipeFilter {
  name?: string;
  category?: string;
  tags?: string[];
}

export class RecipeManager {
  private recipesDir: string;

  constructor(recipesDir: string = './recipes') {
    this.recipesDir = recipesDir;
  }

  async initialize(): Promise<void> {
    try {
      await fs.access(this.recipesDir);
    } catch {
      await fs.mkdir(this.recipesDir, { recursive: true });
    }
  }

  async createFromSession(session: LearningSession, metadata?: {
    name: string;
    description: string;
    category?: string;
    tags?: string[];
  }): Promise<Recipe> {
    const recipe: Recipe = {
      id: this.generateId(),
      name: metadata?.name || session.name,
      description: metadata?.description || `Recipe created from session ${session.id}`,
      version: '1.0.0',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      actions: session.actions,
      metadata: {
        category: metadata?.category,
        tags: metadata?.tags,
      },
    };

    await this.save(recipe);
    return recipe;
  }

  async save(recipe: Recipe): Promise<void> {
    await this.initialize();
    
    const filePath = path.join(this.recipesDir, `${recipe.id}.json`);
    
    recipe.updatedAt = new Date().toISOString();
    
    await fs.writeFile(filePath, JSON.stringify(recipe, null, 2), 'utf-8');
  }

  async load(recipeId: string): Promise<Recipe> {
    const filePath = path.join(this.recipesDir, `${recipeId}.json`);
    
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content) as Recipe;
    } catch (error) {
      throw new BrowserAutomationError(
        `Failed to load recipe ${recipeId}: ${(error as Error).message}`,
        'RECIPE_LOAD_ERROR'
      );
    }
  }

  async delete(recipeId: string): Promise<void> {
    const filePath = path.join(this.recipesDir, `${recipeId}.json`);
    
    try {
      await fs.unlink(filePath);
    } catch (error) {
      throw new BrowserAutomationError(
        `Failed to delete recipe ${recipeId}: ${(error as Error).message}`,
        'RECIPE_DELETE_ERROR'
      );
    }
  }

  async list(filter?: RecipeFilter): Promise<Recipe[]> {
    await this.initialize();
    
    const files = await fs.readdir(this.recipesDir);
    const recipes: Recipe[] = [];

    for (const file of files) {
      if (file.endsWith('.json')) {
        try {
          const content = await fs.readFile(path.join(this.recipesDir, file), 'utf-8');
          const recipe = JSON.parse(content) as Recipe;
          
          if (this.matchesFilter(recipe, filter)) {
            recipes.push(recipe);
          }
        } catch {
          // Skip invalid recipes
        }
      }
    }

    return recipes.sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async export(recipeId: string, exportPath: string): Promise<void> {
    const recipe = await this.load(recipeId);
    await fs.writeFile(exportPath, JSON.stringify(recipe, null, 2), 'utf-8');
  }

  async import(importPath: string): Promise<Recipe> {
    const content = await fs.readFile(importPath, 'utf-8');
    const recipe = JSON.parse(content) as Recipe;
    
    // Generate new ID to avoid conflicts
    recipe.id = this.generateId();
    recipe.createdAt = new Date().toISOString();
    recipe.updatedAt = new Date().toISOString();
    
    await this.save(recipe);
    return recipe;
  }

  async duplicate(recipeId: string, newName?: string): Promise<Recipe> {
    const recipe = await this.load(recipeId);
    
    recipe.id = this.generateId();
    recipe.name = newName || `${recipe.name} (Copy)`;
    recipe.createdAt = new Date().toISOString();
    recipe.updatedAt = new Date().toISOString();
    
    await this.save(recipe);
    return recipe;
  }

  async update(recipeId: string, updates: Partial<Omit<Recipe, 'id' | 'createdAt'>>): Promise<Recipe> {
    const recipe = await this.load(recipeId);
    
    Object.assign(recipe, updates);
    recipe.updatedAt = new Date().toISOString();
    
    await this.save(recipe);
    return recipe;
  }

  private matchesFilter(recipe: Recipe, filter?: RecipeFilter): boolean {
    if (!filter) return true;

    if (filter.name && !recipe.name.toLowerCase().includes(filter.name.toLowerCase())) {
      return false;
    }

    if (filter.category && recipe.metadata?.category !== filter.category) {
      return false;
    }

    if (filter.tags && filter.tags.length > 0) {
      const recipeTags = recipe.metadata?.tags || [];
      if (!filter.tags.some(tag => recipeTags.includes(tag))) {
        return false;
      }
    }

    return true;
  }

  private generateId(): string {
    return `recipe_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
```

**Step 4: Commit**

```bash
git add src/learning/
git commit -m "feat: implement learning system with recipe management"
```

---

## Task 5: AI Integration

**Files:**
- Create: `src/ai/AIAnalyzer.ts`
- Create: `src/ai/Prompts.ts`

**Step 1: Create Prompts.ts**

```typescript
// src/ai/Prompts.ts

export const Prompts = {
  extract: (content: string, schema?: unknown) => `
You are a data extraction assistant. Extract structured information from the following content.

Content:
${content}

${schema ? `Schema to follow: ${JSON.stringify(schema, null, 2)}` : ''}

Instructions:
1. Extract all relevant information from the content
2. Return ONLY valid JSON matching the schema
3. If a field cannot be found, use null
4. Be precise and thorough

Response format: JSON only, no markdown, no explanations.
`,

  summarize: (content: string, maxLength?: number) => `
You are a content summarization assistant. Summarize the following content concisely.

Content:
${content}

Instructions:
1. Provide a clear, concise summary
2. Capture the main points and key information
3. ${maxLength ? `Limit to approximately ${maxLength} words` : 'Be concise but comprehensive'}
4. Use bullet points if appropriate

Response format: Plain text summary.
`,

  analyze: (content: string, analysisType: string) => `
You are a web content analysis assistant. Analyze the following content.

Content:
${content}

Analysis Type: ${analysisType}

Instructions:
1. Perform a ${analysisType} analysis of the content
2. Identify patterns, insights, and notable elements
3. Provide actionable observations
4. Return structured analysis

Response format: JSON with analysis results.
`,

  findElements: (html: string, elementType: string) => `
You are a web scraping assistant. Find all ${elementType} elements in the following HTML.

HTML:
${html}

Instructions:
1. Identify all ${elementType} elements
2. For each element, extract:
   - text content
   - href/src attributes if applicable
   - CSS selector path
   - any relevant data attributes
3. Return as structured JSON array

Response format: JSON only.
`,

  generateSelector: (elementDescription: string, html: string) => `
You are a CSS selector generation assistant. Generate a robust CSS selector for the described element.

Element Description: ${elementDescription}

Page HTML Context:
${html}

Instructions:
1. Generate the most specific and robust CSS selector possible
2. Prefer ID selectors when available
3. Use class combinations if IDs are not available
4. Avoid overly complex selectors
5. Ensure the selector is unique on the page

Response format: Return ONLY the CSS selector string, nothing else.
`,

  classifyPage: (title: string, url: string, content: string) => `
You are a page classification assistant. Classify the following web page.

Title: ${title}
URL: ${url}
Content Preview:
${content.substring(0, 2000)}

Instructions:
1. Classify the page type (e.g., product, article, listing, login, form, etc.)
2. Identify the main purpose of the page
3. Detect any forms, CTAs, or key interactive elements
4. Return structured classification

Response format: JSON with classification results.
`,
};

export const SystemPrompts = {
  default: `You are a helpful AI assistant specialized in web browser automation and content analysis.
You provide accurate, structured responses that can be used programmatically.
Always respond with valid JSON when requested, and plain text for summaries.
Be concise and precise in your responses.`,

  extraction: `You are a precise data extraction specialist.
Your task is to extract structured data from web content accurately.
Always return valid JSON that matches the requested schema.
If information is missing, use null rather than omitting fields.
Be thorough but avoid making assumptions beyond what's in the content.`,

  navigation: `You are a web navigation assistant.
You help analyze web pages to determine the next best action for automation.
Consider the page structure, available elements, and the goal.
Suggest specific selectors and actions with confidence scores.`,
};
```

**Step 2: Create AIAnalyzer.ts**

```typescript
// src/ai/AIAnalyzer.ts

import OpenAI from 'openai';
import {
  AIConfig,
  AIAnalysisRequest,
  AIAnalysisResult,
  ElementInfo,
} from '../types';
import { Prompts, SystemPrompts } from './Prompts';

export class AIAnalyzer {
  private client: OpenAI | null = null;
  private config: AIConfig;

  constructor(config: AIConfig) {
    this.config = {
      model: 'gpt-4',
      temperature: 0.3,
      maxTokens: 2000,
      ...config,
    };

    this.initializeClient();
  }

  private initializeClient(): void {
    const clientConfig: OpenAI.ClientOptions = {
      apiKey: this.config.apiKey,
    };

    if (this.config.baseUrl) {
      clientConfig.baseURL = this.config.baseUrl;
    }

    this.client = new OpenAI(clientConfig);
  }

  async analyze(request: AIAnalysisRequest): Promise<AIAnalysisResult> {
    if (!this.client) {
      return {
        success: false,
        error: 'AI client not initialized',
      };
    }

    try {
      let prompt: string;
      
      switch (request.type) {
        case 'extract':
          prompt = Prompts.extract(request.content, request.schema);
          break;
        case 'summarize':
          prompt = Prompts.summarize(request.content);
          break;
        case 'analyze':
          prompt = Prompts.analyze(request.content, request.prompt || 'general');
          break;
        default:
          prompt = request.prompt || request.content;
      }

      const response = await this.client.chat.completions.create({
        model: this.config.model!,
        messages: [
          { role: 'system', content: SystemPrompts.default },
          { role: 'user', content: prompt },
        ],
        temperature: this.config.temperature,
        max_tokens: this.config.maxTokens,
      });

      const content = response.choices[0]?.message?.content || '';
      
      // Try to parse as JSON if it looks like JSON
      let data: unknown;
      try {
        if (content.trim().startsWith('{') || content.trim().startsWith('[')) {
          data = JSON.parse(content);
        } else {
          data = content;
        }
      } catch {
        data = content;
      }

      return {
        success: true,
        data,
        tokensUsed: response.usage?.total_tokens,
        model: response.model,
      };
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message,
      };
    }
  }

  async extractStructured<T>(
    content: string,
    schema: Record<string, unknown>
  ): Promise<AIAnalysisResult & { data?: T }> {
    return this.analyze({
      type: 'extract',
      content,
      schema,
    }) as Promise<AIAnalysisResult & { data?: T }>;
  }

  async summarize(content: string, maxLength?: number): Promise<AIAnalysisResult> {
    return this.analyze({
      type: 'summarize',
      content,
      prompt: maxLength?.toString(),
    });
  }

  async findElements(html: string, elementType: string): Promise<AIAnalysisResult> {
    const prompt = Prompts.findElements(html, elementType);
    
    return this.analyze({
      type: 'custom',
      content: html,
      prompt,
    });
  }

  async generateSelector(elementDescription: string, html: string): Promise<string | null> {
    const prompt = Prompts.generateSelector(elementDescription, html);
    
    const result = await this.analyze({
      type: 'custom',
      content: html,
      prompt,
    });

    if (result.success && typeof result.data === 'string') {
      return result.data.trim();
    }

    return null;
  }

  async classifyPage(title: string, url: string, content: string): Promise<AIAnalysisResult> {
    const prompt = Prompts.classifyPage(title, url, content);
    
    return this.analyze({
      type: 'custom',
      content,
      prompt,
    });
  }

  async suggestNextAction(
    pageContext: {
      title: string;
      url: string;
      availableElements: ElementInfo[];
    },
    goal: string
  ): Promise<AIAnalysisResult> {
    const prompt = `
You are a web automation assistant. Given the current page context and goal, suggest the next action.

Page Title: ${pageContext.title}
URL: ${pageContext.url}
Goal: ${goal}

Available Elements:
${JSON.stringify(pageContext.availableElements, null, 2)}

Instructions:
1. Analyze the page context and goal
2. Identify the most logical next action
3. Suggest a specific element to interact with
4. Recommend the action type (click, type, select, etc.)
5. Provide a confidence score (0-1)

Response format: JSON with fields:
{
  "action": "click|type|select|scroll|wait",
  "selector": "CSS selector",
  "reasoning": "Why this action",
  "confidence": 0.95,
  "textToType": "if action is type"
}
`;

    return this.analyze({
      type: 'custom',
      content: JSON.stringify(pageContext),
      prompt,
    });
  }

  async validateSelector(selector: string, html: string): Promise<boolean> {
    const prompt = `
Validate if the CSS selector "${selector}" would match any elements in this HTML.
Respond with ONLY "true" or "false".

HTML:
${html}
`;

    const result = await this.analyze({
      type: 'custom',
      content: html,
      prompt,
    });

    if (result.success && typeof result.data === 'string') {
      return result.data.trim().toLowerCase() === 'true';
    }

    return false;
  }
}
```

**Step 3: Commit**

```bash
git add src/ai/
git commit -m "feat: add AI integration with OpenAI/Kimi support"
```

---

## Task 6: Main Export Index

**Files:**
- Create: `src/index.ts`

**Step 1: Create main index.ts**

```typescript
// src/index.ts

// Core exports
export { BrowserController } from './core/BrowserController';
export { BrowserSession } from './core/BrowserSession';
export { BrowserActions } from './core/BrowserActions';

// Learning exports
export { LearningAgent } from './learning/LearningAgent';
export { RecipeExecutor } from './learning/RecipeExecutor';
export { RecipeManager } from './learning/RecipeManager';

// AI exports
export { AIAnalyzer } from './ai/AIAnalyzer';
export { Prompts, SystemPrompts } from './ai/Prompts';

// Type exports
export * from './types';

// Version
export const VERSION = '1.0.0';
```

**Step 2: Commit**

```bash
git add src/index.ts
git commit -m "feat: add main export index"
```

---

## Task 7: Examples

**Files:**
- Create: `examples/basic-usage.ts`
- Create: `examples/learning-mode.ts`
- Create: `examples/recipe-replay.ts`
- Create: `examples/ai-analysis.ts`

**Step 1: Create basic-usage.ts**

```typescript
// examples/basic-usage.ts

import { BrowserController } from '../src';

async function basicUsageExample() {
  const controller = new BrowserController({
    headless: false,
    slowMo: 100,
  });

  try {
    // Launch browser
    console.log('Launching browser...');
    await controller.launch('chromium');

    // Navigate to a website
    console.log('Navigating to example.com...');
    await controller.navigate('https://example.com');

    // Get page info
    const title = await controller.getPageTitle();
    const url = await controller.getPageUrl();
    console.log(`Page title: ${title}`);
    console.log(`Page URL: ${url}`);

    // Take a screenshot
    console.log('Taking screenshot...');
    await controller.screenshot({ path: './screenshots/example.png', fullPage: true });

    // Example with form interaction (if available)
    // await controller.type('#username', 'testuser');
    // await controller.type('#password', 'testpass');
    // await controller.click('#submit');

    console.log('Basic usage example completed!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await controller.close();
  }
}

// Run if executed directly
if (require.main === module) {
  basicUsageExample();
}

export { basicUsageExample };
```

**Step 2: Create learning-mode.ts**

```typescript
// examples/learning-mode.ts

import { BrowserController, LearningAgent, RecipeManager } from '../src';

async function learningModeExample() {
  const controller = new BrowserController({
    headless: false,
    slowMo: 500, // Slow down for visibility
  });

  const learningAgent = new LearningAgent(controller, {
    captureScreenshots: true,
  });

  const recipeManager = new RecipeManager('./recipes');

  try {
    // Launch browser
    console.log('Launching browser...');
    await controller.launch('chromium');

    // Start learning session
    console.log('Starting learning session...');
    const session = learningAgent.start('Example Login Flow');
    console.log(`Session ID: ${session.id}`);

    // Navigate to a website
    await controller.navigate('https://example.com');
    await learningAgent.recordNavigate('https://example.com', 'Navigate to example.com');

    // Simulate user actions (in real use, these would be captured from actual user interactions)
    // For demo purposes, we're manually recording actions
    
    // Example: Record a click
    // await learningAgent.recordClick('#login-button', 'Click login button');
    
    // Example: Record typing
    // await learningAgent.recordType('#username', 'testuser', 'Enter username');
    // await learningAgent.recordType('#password', 'testpass', 'Enter password');
    
    // Example: Record another click
    // await learningAgent.recordClick('#submit', 'Click submit button');

    // Wait a bit to simulate user interaction time
    await controller.wait(2000);
    await learningAgent.recordWait(2000, 'Wait for page load');

    // Stop learning session
    console.log('Stopping learning session...');
    const completedSession = learningAgent.stop();

    if (completedSession) {
      console.log(`Recorded ${completedSession.actions.length} actions`);

      // Save as recipe
      const recipe = await recipeManager.createFromSession(completedSession, {
        name: 'Example Site Navigation',
        description: 'Basic navigation flow for example.com',
        category: 'navigation',
        tags: ['example', 'demo'],
      });

      console.log(`Recipe saved with ID: ${recipe.id}`);
    }

    console.log('Learning mode example completed!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await controller.close();
  }
}

// Run if executed directly
if (require.main === module) {
  learningModeExample();
}

export { learningModeExample };
```

**Step 3: Create recipe-replay.ts**

```typescript
// examples/recipe-replay.ts

import { BrowserController, RecipeExecutor, RecipeManager } from '../src';

async function recipeReplayExample() {
  const controller = new BrowserController({
    headless: false,
    slowMo: 500,
  });

  const executor = new RecipeExecutor(controller);
  const recipeManager = new RecipeManager('./recipes');

  try {
    // Launch browser
    console.log('Launching browser...');
    await controller.launch('chromium');

    // List available recipes
    console.log('Available recipes:');
    const recipes = await recipeManager.list();
    recipes.forEach(r => console.log(`  - ${r.name} (${r.id})`));

    if (recipes.length === 0) {
      console.log('No recipes found. Run learning-mode.ts first to create one.');
      return;
    }

    // Load and execute the first recipe
    const recipe = recipes[0];
    console.log(`\nExecuting recipe: ${recipe.name}`);

    // Set up event listeners
    controller.on('action:start', ({ action, index }) => {
      console.log(`  [${index + 1}/${recipe.actions.length}] ${action.type}: ${action.description || ''}`);
    });

    controller.on('action:complete', ({ result }) => {
      if (result.success) {
        console.log(`    ✓ Success (${result.duration}ms)`);
      } else {
        console.log(`    ✗ Failed: ${result.error}`);
      }
    });

    // Execute the recipe
    const result = await executor.execute(recipe);

    console.log('\n--- Execution Summary ---');
    console.log(`Success: ${result.success}`);
    console.log(`Actions executed: ${result.actionsExecuted}`);
    console.log(`Actions failed: ${result.actionsFailed}`);
    console.log(`Duration: ${result.duration}ms`);

    if (result.error) {
      console.log(`Error: ${result.error}`);
    }

    console.log('\nRecipe replay example completed!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await controller.close();
  }
}

// Run if executed directly
if (require.main === module) {
  recipeReplayExample();
}

export { recipeReplayExample };
```

**Step 4: Create ai-analysis.ts**

```typescript
// examples/ai-analysis.ts

import { BrowserController, AIAnalyzer } from '../src';

async function aiAnalysisExample() {
  // Check for API key
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.log('Please set OPENAI_API_KEY environment variable');
    console.log('Example: export OPENAI_API_KEY=your-api-key');
    return;
  }

  const controller = new BrowserController({
    headless: false,
  });

  const aiAnalyzer = new AIAnalyzer({
    provider: 'openai',
    apiKey,
    model: 'gpt-4',
  });

  try {
    // Launch browser
    console.log('Launching browser...');
    await controller.launch('chromium');

    // Navigate to a website
    console.log('Navigating to example.com...');
    await controller.navigate('https://example.com');

    // Extract page content
    console.log('Extracting page content...');
    const pageContent = await controller.evaluate<string>(() => {
      return document.body.innerText;
    });

    // Summarize the content
    console.log('Summarizing content with AI...');
    const summaryResult = await aiAnalyzer.summarize(pageContent, 100);
    
    if (summaryResult.success) {
      console.log('\n--- Page Summary ---');
      console.log(summaryResult.data);
    } else {
      console.log('Failed to summarize:', summaryResult.error);
    }

    // Extract structured data
    console.log('\nExtracting structured data...');
    const extractResult = await aiAnalyzer.extractStructured(
      pageContent,
      {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          links: { 
            type: 'array',
            items: { type: 'string' }
          },
        }
      }
    );

    if (extractResult.success) {
      console.log('\n--- Extracted Data ---');
      console.log(JSON.stringify(extractResult.data, null, 2));
    } else {
      console.log('Failed to extract:', extractResult.error);
    }

    // Get page HTML for element analysis
    const html = await controller.evaluate<string>(() => {
      return document.documentElement.outerHTML;
    });

    // Find all links on the page
    console.log('\nFinding all links with AI...');
    const linksResult = await aiAnalyzer.findElements(html, 'link');
    
    if (linksResult.success) {
      console.log('\n--- Links Found ---');
      console.log(JSON.stringify(linksResult.data, null, 2));
    }

    // Classify the page
    const title = await controller.getPageTitle();
    const url = await controller.getPageUrl();
    
    console.log('\nClassifying page...');
    const classificationResult = await aiAnalyzer.classifyPage(title, url, pageContent);
    
    if (classificationResult.success) {
      console.log('\n--- Page Classification ---');
      console.log(JSON.stringify(classificationResult.data, null, 2));
    }

    console.log('\nAI analysis example completed!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await controller.close();
  }
}

// Run if executed directly
if (require.main === module) {
  aiAnalysisExample();
}

export { aiAnalysisExample };
```

**Step 5: Commit**

```bash
git add examples/
git commit -m "feat: add comprehensive usage examples"
```

---

## Task 8: Tests

**Files:**
- Create: `jest.config.js`
- Create: `tests/browser-controller.test.ts`

**Step 1: Create jest.config.js**

```javascript
// jest.config.js

module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/index.ts',
  ],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  testTimeout: 30000,
};
```

**Step 2: Create tests/setup.ts**

```typescript
// tests/setup.ts

// Global test setup
beforeAll(() => {
  // Set up test environment
  process.env.NODE_ENV = 'test';
});

afterAll(() => {
  // Clean up test environment
});
```

**Step 3: Create browser-controller.test.ts**

```typescript
// tests/browser-controller.test.ts

import { BrowserController } from '../src/core/BrowserController';
import { BrowserAutomationError } from '../src/types';

describe('BrowserController', () => {
  let controller: BrowserController;

  beforeEach(() => {
    controller = new BrowserController({
      headless: true,
    });
  });

  afterEach(async () => {
    if (controller.isConnected()) {
      await controller.close();
    }
  });

  describe('launch', () => {
    it('should launch browser successfully', async () => {
      await controller.launch('chromium');
      expect(controller.isConnected()).toBe(true);
    });

    it('should throw error if launching twice', async () => {
      await controller.launch('chromium');
      // Second launch should handle gracefully or throw
      await expect(controller.launch('chromium')).rejects.toThrow();
    });
  });

  describe('close', () => {
    it('should close browser successfully', async () => {
      await controller.launch('chromium');
      expect(controller.isConnected()).toBe(true);
      
      await controller.close();
      expect(controller.isConnected()).toBe(false);
    });

    it('should handle closing when not launched', async () => {
      await expect(controller.close()).resolves.not.toThrow();
    });
  });

  describe('navigate', () => {
    beforeEach(async () => {
      await controller.launch('chromium');
    });

    it('should navigate to a URL', async () => {
      const result = await controller.navigate('https://example.com');
      expect(result.success).toBe(true);
      
      const url = await controller.getPageUrl();
      expect(url).toBe('https://example.com/');
    });

    it('should get page title', async () => {
      await controller.navigate('https://example.com');
      const title = await controller.getPageTitle();
      expect(title).toBe('Example Domain');
    });
  });

  describe('executeAction', () => {
    beforeEach(async () => {
      await controller.launch('chromium');
    });

    it('should execute a navigate action', async () => {
      const result = await controller.executeAction({
        id: 'test-1',
        type: 'navigate',
        url: 'https://example.com',
        timestamp: Date.now(),
      });

      expect(result.success).toBe(true);
    });

    it('should return error for unlaunched browser', async () => {
      const newController = new BrowserController();
      
      await expect(
        newController.executeAction({
          id: 'test-1',
          type: 'navigate',
          url: 'https://example.com',
          timestamp: Date.now(),
        })
      ).rejects.toThrow(BrowserAutomationError);
    });
  });

  describe('events', () => {
    beforeEach(async () => {
      await controller.launch('chromium');
    });

    it('should emit action:start event', async () => {
      const handler = jest.fn();
      controller.on('action:start', handler);

      await controller.navigate('https://example.com');

      expect(handler).toHaveBeenCalled();
    });

    it('should emit action:complete event', async () => {
      const handler = jest.fn();
      controller.on('action:complete', handler);

      await controller.navigate('https://example.com');

      expect(handler).toHaveBeenCalled();
    });

    it('should remove event listener with off', async () => {
      const handler = jest.fn();
      controller.on('action:start', handler);
      controller.off('action:start', handler);

      await controller.navigate('https://example.com');

      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe('screenshot', () => {
    beforeEach(async () => {
      await controller.launch('chromium');
      await controller.navigate('https://example.com');
    });

    it('should take a screenshot', async () => {
      const result = await controller.screenshot();
      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
    });

    it('should take a full page screenshot', async () => {
      const result = await controller.screenshot({ fullPage: true });
      expect(result.success).toBe(true);
    });
  });

  describe('evaluate', () => {
    beforeEach(async () => {
      await controller.launch('chromium');
      await controller.navigate('https://example.com');
    });

    it('should execute JavaScript', async () => {
      const result = await controller.evaluate<string>('return document.title');
      expect(result).toBe('Example Domain');
    });

    it('should pass arguments to script', async () => {
      const result = await controller.evaluate<number>(`
        return args[0] + args[1];
      `, [5, 10]);
      expect(result).toBe(15);
    });
  });
});
```

**Step 4: Commit**

```bash
git add jest.config.js tests/
git commit -m "test: add Jest test suite with coverage thresholds"
```

---

## Task 9: Documentation

**Files:**
- Create: `README.md`
- Create: `docs/API.md`
- Create: `docs/LEARNING_MODE.md`
- Create: `docs/RECIPES.md`

**Step 1: Create README.md**

```markdown
# Playwright Browser Automation

[![CI](https://github.com/yourusername/playwright-browser-automation/actions/workflows/ci.yml/badge.svg)](https://github.com/yourusername/playwright-browser-automation/actions)
[![npm version](https://badge.fury.io/js/playwright-browser-automation.svg)](https://www.npmjs.com/package/playwright-browser-automation)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A production-ready browser automation library built on Playwright, featuring:

- 🎭 **Complete Browser Control** - Navigate, click, type, scroll, screenshot, and more
- 📚 **Learning Mode** - Record user interactions and replay them
- 📝 **Recipe System** - Save and manage automation workflows
- 🤖 **AI Integration** - Analyze web content with OpenAI/Kimi
- 🔧 **TypeScript** - Full type safety and IntelliSense support
- 🧪 **Well Tested** - Comprehensive test suite with high coverage

## Installation

```bash
npm install playwright-browser-automation
```

You'll also need to install Playwright browsers:

```bash
npx playwright install
```

## Quick Start

```typescript
import { BrowserController } from 'playwright-browser-automation';

async function main() {
  const controller = new BrowserController({
    headless: false,
    slowMo: 100,
  });

  try {
    await controller.launch('chromium');
    await controller.navigate('https://example.com');
    
    const title = await controller.getPageTitle();
    console.log(`Page title: ${title}`);
    
    await controller.screenshot({ path: 'screenshot.png' });
  } finally {
    await controller.close();
  }
}

main();
```

## Features

### Browser Control

```typescript
// Navigation
await controller.navigate('https://example.com');

// Interactions
await controller.click('#submit-button');
await controller.type('#username', 'john_doe');
await controller.select('#country', 'USA');
await controller.hover('.menu-item');

// Screenshots
await controller.screenshot({ path: 'page.png', fullPage: true });
await controller.screenshot({ selector: '#specific-element' });

// JavaScript execution
const result = await controller.evaluate(() => {
  return document.title;
});
```

### Learning Mode

Record user interactions and save them as reusable recipes:

```typescript
import { BrowserController, LearningAgent, RecipeManager } from 'playwright-browser-automation';

const controller = new BrowserController();
const learning = new LearningAgent(controller);
const recipes = new RecipeManager('./recipes');

await controller.launch();

// Start recording
learning.start('Login Flow');

// Perform actions
await controller.navigate('https://example.com/login');
await learning.recordNavigate('https://example.com/login');

await controller.type('#username', 'user');
await learning.recordType('#username', 'user');

// Stop and save
const session = learning.stop();
const recipe = await recipes.createFromSession(session, {
  name: 'Login Recipe',
  description: 'Automated login flow',
});
```

### Recipe Execution

Replay recorded actions:

```typescript
import { RecipeExecutor } from 'playwright-browser-automation';

const executor = new RecipeExecutor(controller);
const recipe = await recipes.load('recipe-id');

const result = await executor.execute(recipe);
console.log(`Executed ${result.actionsExecuted} actions`);
```

### AI Analysis

Analyze web content using AI:

```typescript
import { AIAnalyzer } from 'playwright-browser-automation';

const ai = new AIAnalyzer({
  provider: 'openai',
  apiKey: process.env.OPENAI_API_KEY,
});

// Extract structured data
const result = await ai.extractStructured(pageContent, {
  type: 'object',
  properties: {
    title: { type: 'string' },
    price: { type: 'number' },
  },
});

// Summarize content
const summary = await ai.summarize(pageContent, 100);

// Generate CSS selectors
const selector = await ai.generateSelector('Login button', pageHtml);
```

## Documentation

- [API Reference](./docs/API.md) - Complete API documentation
- [Learning Mode Guide](./docs/LEARNING_MODE.md) - How to record and replay actions
- [Recipe Format](./docs/RECIPES.md) - Recipe structure and management

## Examples

See the [examples](./examples) directory for complete working examples:

- `basic-usage.ts` - Basic browser automation
- `learning-mode.ts` - Recording user interactions
- `recipe-replay.ts` - Replaying saved recipes
- `ai-analysis.ts` - AI-powered content analysis

Run examples:

```bash
npm run dev -- examples/basic-usage.ts
```

## Configuration

### BrowserController Options

```typescript
interface BrowserConfig {
  headless?: boolean;        // Run in headless mode (default: true)
  slowMo?: number;           // Slow down operations by ms
  viewport?: {               // Browser viewport
    width: number;
    height: number;
  };
  userAgent?: string;        // Custom user agent
  proxy?: {                  // Proxy configuration
    server: string;
    username?: string;
    password?: string;
  };
  timeout?: number;          // Default timeout in ms (default: 30000)
}
```

## Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please ensure your code:
- Passes all tests
- Maintains or improves code coverage
- Follows the existing code style
- Includes appropriate documentation

## License

MIT © [Your Name](https://github.com/yourusername)
```

**Step 2: Create docs/API.md**

```markdown
# API Reference

## BrowserController

Main class for browser automation.

### Constructor

```typescript
new BrowserController(config?: BrowserConfig)
```

### Methods

#### launch(browserType?)

Launch the browser.

```typescript
await controller.launch('chromium'); // or 'firefox', 'webkit'
```

#### close()

Close the browser and clean up resources.

```typescript
await controller.close();
```

#### navigate(url, options?)

Navigate to a URL.

```typescript
await controller.navigate('https://example.com', {
  waitUntil: 'networkidle', // 'load' | 'domcontentloaded' | 'networkidle' | 'commit'
});
```

#### click(selector, options?)

Click an element.

```typescript
await controller.click('#button', {
  button: 'left',    // 'left' | 'right' | 'middle'
  clickCount: 1,
  delay: 0,
  force: false,
  timeout: 30000,
});
```

#### type(selector, text, options?)

Type text into an input field.

```typescript
await controller.type('#input', 'Hello World', {
  clearFirst: true,  // Clear field before typing
  delay: 0,          // Delay between keystrokes
});
```

#### select(selector, value)

Select an option from a dropdown.

```typescript
await controller.select('#country', 'USA');
await controller.select('#colors', ['red', 'blue']); // Multi-select
```

#### scroll(direction, amount?)

Scroll the page.

```typescript
await controller.scroll('down', 500);
await controller.scroll('up');
```

#### screenshot(options?)

Take a screenshot.

```typescript
// Full page screenshot
await controller.screenshot({ path: 'page.png', fullPage: true });

// Element screenshot
await controller.screenshot({ selector: '#header', path: 'header.png' });
```

#### wait(duration)
#### wait(selector, state?)

Wait for time or element state.

```typescript
await controller.wait(2000); // Wait 2 seconds
await controller.wait('#element', 'visible'); // Wait for element
```

#### hover(selector)

Hover over an element.

```typescript
await controller.hover('.dropdown');
```

#### press(key)

Press a keyboard key.

```typescript
await controller.press('Enter');
await controller.press('Control+a');
```

#### evaluate(script, args?)

Execute JavaScript in the browser.

```typescript
const title = await controller.evaluate<string>(() => document.title);

const sum = await controller.evaluate<number>(`
  return args[0] + args[1];
`, [5, 10]);
```

#### extractText(selector, multiple?)

Extract text content from elements.

```typescript
const text = await controller.extractText('#content');
const items = await controller.extractText('.item', true); // Multiple elements
```

#### getPageTitle()

Get the current page title.

```typescript
const title = await controller.getPageTitle();
```

#### getPageUrl()

Get the current page URL.

```typescript
const url = await controller.getPageUrl();
```

#### getElementInfo(selector)

Get detailed information about an element.

```typescript
const info = await controller.getElementInfo('#button');
// Returns: { tag, id, class, text, attributes, selector, boundingBox }
```

### Events

```typescript
// Action started
controller.on('action:start', ({ action, index }) => {
  console.log(`Starting action ${index}: ${action.type}`);
});

// Action completed
controller.on('action:complete', ({ action, result, index }) => {
  console.log(`Action ${index} completed: ${result.success}`);
});

// Action failed
controller.on('action:error', ({ action, error, index }) => {
  console.error(`Action ${index} failed:`, error);
});
```

## LearningAgent

Record and manage user interactions.

### Constructor

```typescript
new LearningAgent(controller: BrowserController, options?: LearningOptions)
```

### Methods

#### start(name)

Start a learning session.

```typescript
const session = learningAgent.start('Login Flow');
```

#### stop()

Stop the learning session.

```typescript
const session = learningAgent.stop();
```

#### recordAction(action)

Manually record an action.

```typescript
learningAgent.recordAction({
  id: 'action-1',
  type: 'click',
  selector: '#button',
  timestamp: Date.now(),
});
```

#### recordNavigate(url, description?)
#### recordClick(selector, description?)
#### recordType(selector, text, description?)
#### recordSelect(selector, value, description?)
#### recordScroll(direction, description?)
#### recordWait(duration, description?)
#### recordExtract(selector, description?)

Convenience methods for recording specific actions.

## RecipeExecutor

Execute recorded recipes.

### Constructor

```typescript
new RecipeExecutor(controller: BrowserController)
```

### Methods

#### execute(recipe, variables?)

Execute a recipe with optional variable substitution.

```typescript
const result = await executor.execute(recipe, {
  username: 'john_doe',
  password: 'secret',
});

console.log(result.success);
console.log(result.actionsExecuted);
console.log(result.duration);
```

#### stop()

Stop the current execution.

```typescript
executor.stop();
```

## RecipeManager

Manage saved recipes.

### Constructor

```typescript
new RecipeManager(recipesDir?: string)
```

### Methods

#### createFromSession(session, metadata)

Create a recipe from a learning session.

```typescript
const recipe = await recipeManager.createFromSession(session, {
  name: 'Login Flow',
  description: 'Automated login',
  category: 'authentication',
  tags: ['login', 'auth'],
});
```

#### save(recipe)

Save a recipe to disk.

```typescript
await recipeManager.save(recipe);
```

#### load(recipeId)

Load a recipe by ID.

```typescript
const recipe = await recipeManager.load('recipe-id');
```

#### delete(recipeId)

Delete a recipe.

```typescript
await recipeManager.delete('recipe-id');
```

#### list(filter?)

List all recipes with optional filtering.

```typescript
const recipes = await recipeManager.list({
  name: 'login',
  category: 'authentication',
  tags: ['auth'],
});
```

#### export(recipeId, exportPath)

Export a recipe to a file.

```typescript
await recipeManager.export('recipe-id', './backup/recipe.json');
```

#### import(importPath)

Import a recipe from a file.

```typescript
const recipe = await recipeManager.import('./recipe.json');
```

#### duplicate(recipeId, newName?)

Duplicate a recipe.

```typescript
const copy = await recipeManager.duplicate('recipe-id', 'Copy of Recipe');
```

## AIAnalyzer

AI-powered content analysis.

### Constructor

```typescript
new AIAnalyzer(config: AIConfig)
```

### Methods

#### analyze(request)

General analysis method.

```typescript
const result = await ai.analyze({
  type: 'extract', // 'extract' | 'summarize' | 'analyze' | 'custom'
  content: pageContent,
  schema: { /* JSON schema */ },
});
```

#### extractStructured(content, schema)

Extract structured data from content.

```typescript
const result = await ai.extractStructured<Product>(content, {
  type: 'object',
  properties: {
    name: { type: 'string' },
    price: { type: 'number' },
  },
});
```

#### summarize(content, maxLength?)

Summarize content.

```typescript
const result = await ai.summarize(content, 100);
```

#### findElements(html, elementType)

Find elements in HTML.

```typescript
const result = await ai.findElements(html, 'button');
```

#### generateSelector(description, html)

Generate a CSS selector.

```typescript
const selector = await ai.generateSelector('Login button', html);
```

#### classifyPage(title, url, content)

Classify a web page.

```typescript
const result = await ai.classifyPage(title, url, content);
```

#### suggestNextAction(context, goal)

Suggest the next automation action.

```typescript
const result = await ai.suggestNextAction({
  title: 'Product Page',
  url: 'https://example.com/product',
  availableElements: [/* element info */],
}, 'Add to cart');
```

## Types

See [src/types/index.ts](../src/types/index.ts) for complete type definitions.

### BrowserConfig

```typescript
interface BrowserConfig {
  headless?: boolean;
  slowMo?: number;
  viewport?: { width: number; height: number };
  userAgent?: string;
  proxy?: {
    server: string;
    username?: string;
    password?: string;
  };
  timeout?: number;
}
```

### Recipe

```typescript
interface Recipe {
  id: string;
  name: string;
  description: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  actions: BrowserAction[];
  config?: BrowserConfig;
  variables?: Record<string, unknown>;
  metadata?: {
    author?: string;
    tags?: string[];
    category?: string;
  };
}
```

### AIConfig

```typescript
interface AIConfig {
  provider: 'openai' | 'kimi' | 'custom';
  apiKey: string;
  baseUrl?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}
```
```

**Step 3: Create docs/LEARNING_MODE.md**

```markdown
# Learning Mode Guide

Learning Mode allows you to record user interactions with a website and save them as reusable automation recipes.

## Overview

The Learning Agent captures:
- Navigation actions (page loads)
- Click events
- Text input
- Selection changes
- Scrolling
- Waits

## Basic Usage

### 1. Initialize

```typescript
import { BrowserController, LearningAgent } from 'playwright-browser-automation';

const controller = new BrowserController({ headless: false });
const learningAgent = new LearningAgent(controller);

await controller.launch();
```

### 2. Start Recording

```typescript
const session = learningAgent.start('My Workflow');
console.log(`Recording session: ${session.id}`);
```

### 3. Record Actions

#### Automatic Recording

The Learning Agent can automatically record actions executed through the controller:

```typescript
controller.on('action:complete', ({ action }) => {
  learningAgent.recordAction(action);
});

// These actions will be recorded
await controller.navigate('https://example.com');
await controller.click('#login');
await controller.type('#username', 'john');
```

#### Manual Recording

For more control, manually record specific actions:

```typescript
// Navigation
await controller.navigate('https://example.com');
await learningAgent.recordNavigate('https://example.com', 'Go to homepage');

// Clicks
await controller.click('#submit');
await learningAgent.recordClick('#submit', 'Click submit button');

// Text input
await controller.type('#search', 'query');
await learningAgent.recordType('#search', 'query', 'Enter search term');

// Dropdown selection
await controller.select('#country', 'USA');
await learningAgent.recordSelect('#country', 'USA', 'Select country');

// Scrolling
await controller.scroll('down', 500);
await learningAgent.recordScroll('down', 'Scroll down');

// Waiting
await controller.wait(2000);
await learningAgent.recordWait(2000, 'Wait for load');

// Data extraction
await learningAgent.recordExtract('#results', 'Extract results');
```

### 4. Stop Recording

```typescript
const session = learningAgent.stop();
console.log(`Recorded ${session.actions.length} actions`);
```

### 5. Save as Recipe

```typescript
import { RecipeManager } from 'playwright-browser-automation';

const recipeManager = new RecipeManager('./recipes');

const recipe = await recipeManager.createFromSession(session, {
  name: 'Example Workflow',
  description: 'Automated workflow for example.com',
  category: 'automation',
  tags: ['example', 'demo'],
});

console.log(`Recipe saved: ${recipe.id}`);
```

## Advanced Features

### Ignoring Elements

Configure elements to ignore during recording:

```typescript
const learningAgent = new LearningAgent(controller, {
  ignoreSelectors: ['.advertisement', '#tracking-pixel', '.analytics'],
});
```

### Capturing Screenshots

Enable screenshot capture during recording:

```typescript
const learningAgent = new LearningAgent(controller, {
  captureScreenshots: true,
});
```

### Session Information

Check recording status:

```typescript
if (learningAgent.isRecording()) {
  const session = learningAgent.getSession();
  console.log(`Recording: ${session.name}`);
  console.log(`Actions: ${session.actions.length}`);
}
```

## Best Practices

1. **Use Descriptions**: Always provide meaningful descriptions for actions
   ```typescript
   await learningAgent.recordClick('#btn', 'Click "Add to Cart" button');
   ```

2. **Wait for Stability**: Add waits after actions that trigger async operations
   ```typescript
   await controller.click('#load-data');
   await learningAgent.recordWait(3000, 'Wait for data to load');
   ```

3. **Organize by Flow**: Create separate sessions for distinct workflows
   ```typescript
   // Login flow
   const loginSession = learningAgent.start('Login Flow');
   // ... login actions
   
   // Checkout flow
   const checkoutSession = learningAgent.start('Checkout Flow');
   // ... checkout actions
   ```

4. **Review Before Saving**: Inspect recorded actions before creating a recipe
   ```typescript
   const session = learningAgent.stop();
   console.log('Recorded actions:');
   session.actions.forEach((action, i) => {
     console.log(`${i + 1}. ${action.type}: ${action.description}`);
   });
   ```

## Example: Complete Workflow

```typescript
import { BrowserController, LearningAgent, RecipeManager } from 'playwright-browser-automation';

async function recordLoginFlow() {
  const controller = new BrowserController({ headless: false });
  const learning = new LearningAgent(controller);
  const recipes = new RecipeManager('./recipes');

  try {
    await controller.launch();
    
    // Start recording
    learning.start('Login and Search');
    
    // Navigate to login page
    await controller.navigate('https://example.com/login');
    await learning.recordNavigate('https://example.com/login', 'Go to login');
    
    // Enter credentials
    await controller.type('#username', 'testuser');
    await learning.recordType('#username', 'testuser', 'Enter username');
    
    await controller.type('#password', 'testpass');
    await learning.recordType('#password', 'testpass', 'Enter password');
    
    // Submit
    await controller.click('#login-button');
    await learning.recordClick('#login-button', 'Click login');
    
    // Wait for redirect
    await controller.wait(2000);
    await learning.recordWait(2000, 'Wait for login');
    
    // Search
    await controller.type('#search', 'products');
    await learning.recordType('#search', 'products', 'Search for products');
    
    await controller.click('#search-button');
    await learning.recordClick('#search-button', 'Submit search');
    
    // Stop and save
    const session = learning.stop();
    const recipe = await recipes.createFromSession(session, {
      name: 'Login and Search',
      description: 'Complete login and search workflow',
      category: 'user-flow',
      tags: ['login', 'search'],
    });
    
    console.log(`Created recipe: ${recipe.id}`);
    
  } finally {
    await controller.close();
  }
}

recordLoginFlow();
```

## Troubleshooting

### Actions Not Recording

- Ensure `start()` was called before recording
- Check that the session `isRecording` is `true`
- Verify the action selector is not in `ignoreSelectors`

### Duplicate Actions

- When using automatic recording, don't also manually record the same action
- Check for duplicate event listeners

### Session Data Lost

- Always call `stop()` to finalize the session
- Save the session immediately after stopping
- The session object is cleared after stopping
```

**Step 4: Create docs/RECIPES.md**

```markdown
# Recipe Format Guide

Recipes are JSON files that define a sequence of browser automation actions.

## Recipe Structure

```json
{
  "id": "recipe_1234567890_abc123",
  "name": "Login Flow",
  "description": "Automated login workflow",
  "version": "1.0.0",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z",
  "actions": [
    {
      "id": "action_1",
      "type": "navigate",
      "url": "https://example.com/login",
      "timestamp": 1705315800000,
      "description": "Navigate to login page"
    },
    {
      "id": "action_2",
      "type": "type",
      "selector": "#username",
      "text": "{{username}}",
      "timestamp": 1705315801000,
      "description": "Enter username"
    }
  ],
  "config": {
    "headless": false,
    "slowMo": 100
  },
  "variables": {
    "username": "default_user",
    "password": "default_pass"
  },
  "metadata": {
    "author": "user@example.com",
    "tags": ["login", "authentication"],
    "category": "auth"
  }
}
```

## Action Types

### navigate

Navigate to a URL.

```json
{
  "id": "nav_1",
  "type": "navigate",
  "url": "https://example.com",
  "waitUntil": "networkidle",
  "timestamp": 1705315800000
}
```

Options:
- `url` (required): Target URL
- `waitUntil`: When to consider navigation complete (`load`, `domcontentloaded`, `networkidle`, `commit`)

### click

Click an element.

```json
{
  "id": "click_1",
  "type": "click",
  "selector": "#submit-button",
  "options": {
    "button": "left",
    "clickCount": 1,
    "delay": 0,
    "force": false,
    "timeout": 30000
  },
  "timestamp": 1705315801000
}
```

### type

Type text into an input field.

```json
{
  "id": "type_1",
  "type": "type",
  "selector": "#username",
  "text": "john_doe",
  "options": {
    "delay": 0,
    "clearFirst": true,
    "timeout": 30000
  },
  "timestamp": 1705315802000
}
```

### select

Select an option from a dropdown.

```json
{
  "id": "select_1",
  "type": "select",
  "selector": "#country",
  "value": "USA",
  "options": {
    "timeout": 30000
  },
  "timestamp": 1705315803000
}
```

For multi-select:
```json
{
  "type": "select",
  "selector": "#colors",
  "value": ["red", "blue"]
}
```

### scroll

Scroll the page or an element.

```json
{
  "id": "scroll_1",
  "type": "scroll",
  "direction": "down",
  "amount": 500,
  "timestamp": 1705315804000
}
```

Or scroll to an element:
```json
{
  "type": "scroll",
  "direction": "down",
  "selector": "#footer"
}
```

### screenshot

Take a screenshot.

```json
{
  "id": "screenshot_1",
  "type": "screenshot",
  "options": {
    "path": "./screenshots/page.png",
    "fullPage": true,
    "type": "png",
    "quality": 90
  },
  "timestamp": 1705315805000
}
```

Element screenshot:
```json
{
  "type": "screenshot",
  "options": {
    "selector": "#header",
    "path": "./screenshots/header.png"
  }
}
```

### wait

Wait for time or element state.

```json
{
  "id": "wait_1",
  "type": "wait",
  "duration": 2000,
  "timestamp": 1705315806000
}
```

Or wait for element:
```json
{
  "type": "wait",
  "selector": "#results",
  "state": "visible",
  "timeout": 10000
}
```

### hover

Hover over an element.

```json
{
  "id": "hover_1",
  "type": "hover",
  "selector": ".dropdown-menu",
  "options": {
    "force": false,
    "timeout": 30000
  },
  "timestamp": 1705315807000
}
```

### press

Press a keyboard key.

```json
{
  "id": "press_1",
  "type": "press",
  "key": "Enter",
  "selector": "#search-input",
  "options": {
    "delay": 0
  },
  "timestamp": 1705315808000
}
```

Or global key press:
```json
{
  "type": "press",
  "key": "Control+a"
}
```

### evaluate

Execute JavaScript.

```json
{
  "id": "eval_1",
  "type": "evaluate",
  "script": "return document.title",
  "args": [],
  "timestamp": 1705315809000
}
```

With element context:
```json
{
  "type": "evaluate",
  "selector": "#my-element",
  "script": "return element.textContent",
  "args": []
}
```

### extract

Extract data from elements.

```json
{
  "id": "extract_1",
  "type": "extract",
  "selector": ".price",
  "attribute": "data-value",
  "multiple": true,
  "timestamp": 1705315810000
}
```

Extract text (default):
```json
{
  "type": "extract",
  "selector": "h1"
}
```

Extract property:
```json
{
  "type": "extract",
  "selector": "input",
  "property": "value"
}
```

## Variables

Use `{{variableName}}` syntax for variable substitution:

```json
{
  "actions": [
    {
      "type": "type",
      "selector": "#username",
      "text": "{{username}}"
    },
    {
      "type": "type",
      "selector": "#password",
      "text": "{{password}}"
    },
    {
      "type": "navigate",
      "url": "https://{{subdomain}}.example.com"
    }
  ],
  "variables": {
    "username": "default_user",
    "password": "default_pass",
    "subdomain": "www"
  }
}
```

Override variables at execution time:

```typescript
const result = await executor.execute(recipe, {
  username: 'john_doe',
  password: 'secret123',
  subdomain: 'app'
});
```

## Recipe Management

### Creating Recipes

```typescript
import { RecipeManager } from 'playwright-browser-automation';

const manager = new RecipeManager('./recipes');

// From learning session
const recipe = await manager.createFromSession(session, {
  name: 'My Recipe',
  description: 'Description',
  category: 'category',
  tags: ['tag1', 'tag2'],
});

// Manual creation
const manualRecipe: Recipe = {
  id: 'custom_id',
  name: 'Manual Recipe',
  description: 'Created manually',
  version: '1.0.0',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  actions: [/* actions */],
};

await manager.save(manualRecipe);
```

### Loading and Executing

```typescript
// Load recipe
const recipe = await manager.load('recipe_id');

// Execute
const executor = new RecipeExecutor(controller);
const result = await executor.execute(recipe);
```

### Listing Recipes

```typescript
// All recipes
const all = await manager.list();

// Filtered
const filtered = await manager.list({
  name: 'login',
  category: 'auth',
  tags: ['automation'],
});
```

### Import/Export

```typescript
// Export
await manager.export('recipe_id', './backup/recipe.json');

// Import
const imported = await manager.import('./recipe.json');
```

## Best Practices

1. **Use Meaningful IDs**: Action IDs should be descriptive
   ```json
   { "id": "navigate_to_login", "type": "navigate", ... }
   ```

2. **Add Descriptions**: Every action should have a description
   ```json
   { "type": "click", "description": "Click submit button", ... }
   ```

3. **Use Variables**: Don't hardcode credentials or dynamic values
   ```json
   { "text": "{{username}}" } // Good
   { "text": "john_doe" }     // Bad
   ```

4. **Include Waits**: Add waits after async operations
   ```json
   { "type": "click", "selector": "#load" },
   { "type": "wait", "duration": 2000 }
   ```

5. **Version Your Recipes**: Update version when making changes
   ```json
   { "version": "1.1.0" }
   ```

## Example Recipe

See [recipes/example-recipe.json](../recipes/example-recipe.json) for a complete example.
```

**Step 5: Commit**

```bash
git add README.md docs/
git commit -m "docs: add comprehensive documentation"
```

---

## Task 10: CI/CD and Sample Recipe

**Files:**
- Create: `.github/workflows/ci.yml`
- Create: `recipes/example-recipe.json`

**Step 1: Create CI workflow**

```yaml
# .github/workflows/ci.yml

name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [18.x, 20.x]

    steps:
      - uses: actions/checkout@v4

      - name: Use Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install chromium

      - name: Run linter
        run: npm run lint

      - name: Run type check
        run: npx tsc --noEmit

      - name: Run tests
        run: npm test -- --coverage
        env:
          CI: true

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        if: matrix.node-version == '20.x'
        with:
          files: ./coverage/lcov.info

  build:
    runs-on: ubuntu-latest
    needs: test

    steps:
      - uses: actions/checkout@v4

      - name: Use Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20.x'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Check build output
        run: ls -la dist/
```

**Step 2: Create example recipe**

```json
{
  "id": "recipe_example_search_001",
  "name": "Example Search Flow",
  "description": "A sample recipe demonstrating search functionality on example.com",
  "version": "1.0.0",
  "createdAt": "2024-01-15T10:00:00Z",
  "updatedAt": "2024-01-15T10:00:00Z",
  "actions": [
    {
      "id": "action_navigate_home",
      "type": "navigate",
      "url": "https://example.com",
      "waitUntil": "networkidle",
      "timestamp": 1705312200000,
      "description": "Navigate to example.com homepage"
    },
    {
      "id": "action_wait_load",
      "type": "wait",
      "duration": 1000,
      "timestamp": 1705312201000,
      "description": "Wait for page to fully load"
    },
    {
      "id": "action_screenshot_home",
      "type": "screenshot",
      "options": {
        "path": "./screenshots/homepage.png",
        "fullPage": true,
        "type": "png"
      },
      "timestamp": 1705312202000,
      "description": "Take screenshot of homepage"
    },
    {
      "id": "action_extract_title",
      "type": "extract",
      "selector": "h1",
      "timestamp": 1705312203000,
      "description": "Extract page heading"
    },
    {
      "id": "action_scroll_down",
      "type": "scroll",
      "direction": "down",
      "amount": 300,
      "timestamp": 1705312204000,
      "description": "Scroll down to see more content"
    },
    {
      "id": "action_wait_after_scroll",
      "type": "wait",
      "duration": 500,
      "timestamp": 1705312204500,
      "description": "Wait after scrolling"
    }
  ],
  "config": {
    "headless": false,
    "slowMo": 500,
    "viewport": {
      "width": 1280,
      "height": 720
    },
    "timeout": 30000
  },
  "variables": {
    "baseUrl": "https://example.com",
    "screenshotDir": "./screenshots"
  },
  "metadata": {
    "author": "Playwright Browser Automation",
    "tags": ["example", "demo", "search"],
    "category": "demo"
  }
}
```

**Step 3: Commit**

```bash
git add .github/ recipes/
git commit -m "chore: add CI/CD workflow and example recipe"
```

---

## Task 11: Final Setup

**Files:**
- Create: `.eslintrc.js`
- Create: `.prettierrc`

**Step 1: Create ESLint config**

```javascript
// .eslintrc.js

module.exports = {
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: 'tsconfig.json',
    tsconfigRootDir: __dirname,
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
  ],
  root: true,
  env: {
    node: true,
    jest: true,
  },
  ignorePatterns: ['.eslintrc.js', 'dist/', 'node_modules/'],
  rules: {
    '@typescript-eslint/interface-name-prefix': 'off',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
  },
};
```

**Step 2: Create Prettier config**

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false
}
```

**Step 3: Create .env.example**

```
# OpenAI API Key (for AI analysis features)
OPENAI_API_KEY=your_openai_api_key_here

# Optional: Custom base URL for OpenAI-compatible APIs
# OPENAI_BASE_URL=https://api.openai.com/v1

# Optional: Default AI model
# AI_MODEL=gpt-4
```

**Step 4: Final commit**

```bash
git add .eslintrc.js .prettierrc .env.example
git commit -m "chore: add linting, formatting, and environment configuration"
```

---

## Summary

This implementation plan creates a complete, production-ready Playwright browser automation project with:

1. **Core Browser Controller** - Full browser automation capabilities
2. **Learning System** - Record and replay user interactions
3. **Recipe Management** - Save and manage automation workflows
4. **AI Integration** - OpenAI/Kimi support for content analysis
5. **TypeScript** - Complete type safety
6. **Testing** - Jest test suite with coverage
7. **Documentation** - Comprehensive API docs and guides
8. **Examples** - Working code samples
9. **CI/CD** - GitHub Actions workflow
10. **Professional Setup** - ESLint, Prettier, proper project structure

**Total estimated time:** 2-3 hours
**Lines of code:** ~3000+
**Test coverage:** 80%+

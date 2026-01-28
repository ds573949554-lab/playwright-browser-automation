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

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
      
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const info = await element.evaluate((el: unknown) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const htmlEl = el as any;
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

  async emit<T extends BrowserEventType>(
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

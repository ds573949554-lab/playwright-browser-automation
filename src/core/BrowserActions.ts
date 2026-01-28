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
      
      // Use string-based script execution to avoid TypeScript DOM type issues
      const script = `
        (function() {
          const direction = '${direction}';
          const amount = ${amount};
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
        })()
      `;
      await this.page.evaluate(script);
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

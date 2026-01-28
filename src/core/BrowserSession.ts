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

// src/learning/LearningAgent.ts

import { BrowserController } from '../core/BrowserController';
import {
  LearningSession,
  LearningOptions,
  BrowserAction,
  BrowserEventMap,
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

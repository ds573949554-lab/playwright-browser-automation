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

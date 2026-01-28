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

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

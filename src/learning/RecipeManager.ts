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

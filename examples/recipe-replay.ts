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

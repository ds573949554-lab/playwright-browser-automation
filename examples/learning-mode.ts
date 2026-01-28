// examples/learning-mode.ts

import { BrowserController, LearningAgent, RecipeManager } from '../src';

async function learningModeExample() {
  const controller = new BrowserController({
    headless: false,
    slowMo: 500, // Slow down for visibility
  });

  const learningAgent = new LearningAgent(controller, {
    captureScreenshots: true,
  });

  const recipeManager = new RecipeManager('./recipes');

  try {
    // Launch browser
    console.log('Launching browser...');
    await controller.launch('chromium');

    // Start learning session
    console.log('Starting learning session...');
    const session = learningAgent.start('Example Login Flow');
    console.log(`Session ID: ${session.id}`);

    // Navigate to a website
    await controller.navigate('https://example.com');
    await learningAgent.recordNavigate('https://example.com', 'Navigate to example.com');

    // Simulate user actions (in real use, these would be captured from actual user interactions)
    // For demo purposes, we're manually recording actions
    
    // Example: Record a click
    // await learningAgent.recordClick('#login-button', 'Click login button');
    
    // Example: Record typing
    // await learningAgent.recordType('#username', 'testuser', 'Enter username');
    // await learningAgent.recordType('#password', 'testpass', 'Enter password');
    
    // Example: Record another click
    // await learningAgent.recordClick('#submit', 'Click submit button');

    // Wait a bit to simulate user interaction time
    await controller.wait(2000);
    await learningAgent.recordWait(2000, 'Wait for page load');

    // Stop learning session
    console.log('Stopping learning session...');
    const completedSession = learningAgent.stop();

    if (completedSession) {
      console.log(`Recorded ${completedSession.actions.length} actions`);

      // Save as recipe
      const recipe = await recipeManager.createFromSession(completedSession, {
        name: 'Example Site Navigation',
        description: 'Basic navigation flow for example.com',
        category: 'navigation',
        tags: ['example', 'demo'],
      });

      console.log(`Recipe saved with ID: ${recipe.id}`);
    }

    console.log('Learning mode example completed!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await controller.close();
  }
}

// Run if executed directly
if (require.main === module) {
  learningModeExample();
}

export { learningModeExample };

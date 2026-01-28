# Learning Mode Guide

Learning Mode allows you to record user interactions with a website and save them as reusable automation recipes.

## Table of Contents

- [Overview](#overview)
- [Basic Usage](#basic-usage)
- [Recording Actions](#recording-actions)
- [Advanced Features](#advanced-features)
- [Best Practices](#best-practices)
- [Complete Example](#complete-example)
- [Troubleshooting](#troubleshooting)

---

## Overview

The Learning Agent captures browser interactions and stores them as a sequence of actions that can be replayed later. This is perfect for:

- Creating automated tests from manual testing
- Building reusable automation workflows
- Documenting user journeys
- Rapid test creation

### What Gets Recorded

The Learning Agent captures:
- **Navigation actions** - Page loads and URL changes
- **Click events** - Mouse clicks on elements
- **Text input** - Typing into form fields
- **Selection changes** - Dropdown selections
- **Scrolling** - Page and element scrolling
- **Waits** - Explicit wait times
- **Data extraction** - Content extraction markers

---

## Basic Usage

### 1. Initialize

```typescript
import { BrowserController, LearningAgent } from 'playwright-browser-automation';

const controller = new BrowserController({ 
  headless: false  // Set to false to see the browser
});

const learningAgent = new LearningAgent(controller);

await controller.launch();
```

### 2. Start Recording

```typescript
const session = learningAgent.start('My Workflow');
console.log(`Recording session: ${session.id}`);
console.log(`Session name: ${session.name}`);
console.log(`Started at: ${session.startTime}`);
```

### 3. Stop Recording

```typescript
const session = learningAgent.stop();

if (session) {
  console.log(`Recording stopped at: ${session.endTime}`);
  console.log(`Total actions recorded: ${session.actions.length}`);
}
```

### 4. Save as Recipe

```typescript
import { RecipeManager } from 'playwright-browser-automation';

const recipeManager = new RecipeManager('./recipes');

const recipe = await recipeManager.createFromSession(session, {
  name: 'Example Workflow',
  description: 'Automated workflow for example.com',
  category: 'automation',
  tags: ['example', 'demo'],
});

console.log(`Recipe saved with ID: ${recipe.id}`);
```

---

## Recording Actions

### Automatic Recording

The Learning Agent can automatically record actions executed through the controller:

```typescript
// Set up automatic recording
controller.on('action:complete', ({ action }) => {
  learningAgent.recordAction(action);
});

// These actions will be automatically recorded
await controller.navigate('https://example.com');
await controller.click('#login');
await controller.type('#username', 'john');
await controller.type('#password', 'secret');
await controller.click('#submit');
```

### Manual Recording

For more control, manually record specific actions:

#### Navigation

```typescript
await controller.navigate('https://example.com');
await learningAgent.recordNavigate('https://example.com', 'Go to homepage');
```

#### Clicks

```typescript
await controller.click('#submit');
await learningAgent.recordClick('#submit', 'Click submit button');
```

#### Text Input

```typescript
await controller.type('#search', 'query');
await learningAgent.recordType('#search', 'query', 'Enter search term');
```

#### Dropdown Selection

```typescript
await controller.select('#country', 'USA');
await learningAgent.recordSelect('#country', 'USA', 'Select country');
```

#### Scrolling

```typescript
await controller.scroll('down', 500);
await learningAgent.recordScroll('down', 'Scroll down to see more content');
```

#### Waiting

```typescript
await controller.wait(2000);
await learningAgent.recordWait(2000, 'Wait for page to load');
```

#### Data Extraction

```typescript
// Mark a point for data extraction
await learningAgent.recordExtract('#results', 'Extract search results');
```

---

## Advanced Features

### Ignoring Elements

Configure elements to ignore during recording:

```typescript
const learningAgent = new LearningAgent(controller, {
  ignoreSelectors: [
    '.advertisement',     // Ignore ads
    '#tracking-pixel',    // Ignore tracking elements
    '.analytics',         // Ignore analytics
    '.cookie-banner'      // Ignore cookie banners
  ],
});
```

### Capturing Screenshots

Enable screenshot capture during recording:

```typescript
const learningAgent = new LearningAgent(controller, {
  captureScreenshots: true,
});

// Screenshots will be captured at key points
```

### Session Information

Check recording status and session details:

```typescript
// Check if recording
if (learningAgent.isRecording()) {
  console.log('Currently recording...');
}

// Get session info
const session = learningAgent.getSession();
if (session) {
  console.log(`Recording: ${session.name}`);
  console.log(`Actions recorded: ${session.actions.length}`);
  console.log(`Session ID: ${session.id}`);
}
```

### Custom Action Recording

Record any custom action:

```typescript
learningAgent.recordAction({
  id: 'custom-action-1',
  type: 'evaluate',
  script: 'return document.title',
  timestamp: Date.now(),
  description: 'Get page title'
});
```

---

## Best Practices

### 1. Use Descriptive Names

Always provide meaningful descriptions for actions:

```typescript
// Good
await learningAgent.recordClick('#btn', 'Click "Add to Cart" button');

// Bad
await learningAgent.recordClick('#btn');
```

### 2. Wait for Stability

Add waits after actions that trigger async operations:

```typescript
await controller.click('#load-data');
await learningAgent.recordWait(3000, 'Wait for data to load');

await controller.click('#submit');
await learningAgent.recordWait(2000, 'Wait for form submission');
```

### 3. Organize by Flow

Create separate sessions for distinct workflows:

```typescript
// Login flow
const loginSession = learningAgent.start('Login Flow');
await controller.navigate('https://example.com/login');
await learningAgent.recordNavigate('https://example.com/login');
// ... login actions
learningAgent.stop();

// Checkout flow
const checkoutSession = learningAgent.start('Checkout Flow');
await controller.navigate('https://example.com/checkout');
await learningAgent.recordNavigate('https://example.com/checkout');
// ... checkout actions
learningAgent.stop();
```

### 4. Review Before Saving

Inspect recorded actions before creating a recipe:

```typescript
const session = learningAgent.stop();

console.log('Recorded actions:');
session.actions.forEach((action, i) => {
  console.log(`${i + 1}. ${action.type}: ${action.description || 'No description'}`);
  if (action.type === 'click') {
    console.log(`   Selector: ${action.selector}`);
  }
});

// Optionally edit actions before saving
// session.actions = session.actions.filter(a => a.type !== 'wait');

const recipe = await recipeManager.createFromSession(session, {
  name: 'My Recipe',
  description: 'Automated workflow'
});
```

### 5. Handle Dynamic Content

For dynamic content, use robust selectors:

```typescript
// Prefer data attributes over classes
await learningAgent.recordClick('[data-testid="submit-button"]', 'Click submit');

// Avoid auto-generated classes
// Bad: await learningAgent.recordClick('.btn-abc123');
// Good: await learningAgent.recordClick('#submit-button');
```

---

## Complete Example

Here's a complete example of recording a login and search workflow:

```typescript
import { BrowserController, LearningAgent, RecipeManager } from 'playwright-browser-automation';

async function recordLoginFlow() {
  // Initialize
  const controller = new BrowserController({ 
    headless: false,
    slowMo: 500  // Slow down for visibility
  });
  
  const learning = new LearningAgent(controller, {
    captureScreenshots: true,
    ignoreSelectors: ['.cookie-banner', '.advertisement']
  });
  
  const recipes = new RecipeManager('./recipes');

  try {
    // Launch browser
    await controller.launch();
    
    // Start recording
    console.log('🎬 Starting recording...');
    learning.start('Login and Search');
    
    // Navigate to login page
    console.log('📄 Navigating to login page...');
    await controller.navigate('https://example.com/login');
    await learning.recordNavigate('https://example.com/login', 'Go to login page');
    
    // Enter credentials
    console.log('⌨️  Entering credentials...');
    await controller.type('#username', 'testuser');
    await learning.recordType('#username', 'testuser', 'Enter username');
    
    await controller.type('#password', 'testpass');
    await learning.recordType('#password', 'testpass', 'Enter password');
    
    // Submit login
    console.log('🖱️  Submitting login...');
    await controller.click('#login-button');
    await learning.recordClick('#login-button', 'Click login button');
    
    // Wait for redirect
    console.log('⏱️  Waiting for login...');
    await controller.wait(2000);
    await learning.recordWait(2000, 'Wait for login to complete');
    
    // Perform search
    console.log('🔍 Performing search...');
    await controller.type('#search', 'products');
    await learning.recordType('#search', 'products', 'Search for products');
    
    await controller.click('#search-button');
    await learning.recordClick('#search-button', 'Submit search');
    
    // Wait for results
    await controller.wait(1500);
    await learning.recordWait(1500, 'Wait for search results');
    
    // Extract results
    await learning.recordExtract('.search-result', 'Extract search results');
    
    // Stop recording
    console.log('🛑 Stopping recording...');
    const session = learning.stop();
    
    console.log(`\n✅ Recorded ${session.actions.length} actions:`);
    session.actions.forEach((action, i) => {
      console.log(`  ${i + 1}. ${action.type}: ${action.description}`);
    });
    
    // Save as recipe
    console.log('\n💾 Saving recipe...');
    const recipe = await recipes.createFromSession(session, {
      name: 'Login and Search',
      description: 'Complete login and search workflow',
      category: 'user-flow',
      tags: ['login', 'search', 'automation'],
    });
    
    console.log(`\n✨ Recipe created: ${recipe.id}`);
    console.log(`   Name: ${recipe.name}`);
    console.log(`   Actions: ${recipe.actions.length}`);
    console.log(`   Created: ${recipe.createdAt}`);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await controller.close();
    console.log('\n👋 Browser closed');
  }
}

// Run the example
recordLoginFlow();
```

---

## Troubleshooting

### Actions Not Recording

**Problem:** Actions are not being recorded

**Solutions:**
1. Ensure `start()` was called before recording
   ```typescript
   learningAgent.start('Session Name');
   ```

2. Check that the session `isRecording` is `true`
   ```typescript
   console.log(learningAgent.isRecording()); // Should be true
   ```

3. Verify the action selector is not in `ignoreSelectors`
   ```typescript
   // Check if selector is ignored
   const isIgnored = learningAgent.options.ignoreSelectors?.some(
     pattern => selector.includes(pattern)
   );
   ```

### Duplicate Actions

**Problem:** Same action recorded multiple times

**Solutions:**
1. When using automatic recording, don't also manually record the same action
   ```typescript
   // Choose one approach:
   // Automatic
   controller.on('action:complete', ({ action }) => {
     learningAgent.recordAction(action);
   });
   
   // OR Manual
   await learningAgent.recordClick('#button');
   ```

2. Check for duplicate event listeners
   ```typescript
   // Remove old listeners before adding new ones
   controller.off('action:complete', oldHandler);
   controller.on('action:complete', newHandler);
   ```

### Session Data Lost

**Problem:** Session data is empty or incomplete

**Solutions:**
1. Always call `stop()` to finalize the session
   ```typescript
   const session = learningAgent.stop();
   ```

2. Save the session immediately after stopping
   ```typescript
   const session = learningAgent.stop();
   await recipeManager.createFromSession(session, { ... });
   ```

3. The session object is cleared after stopping, so store it
   ```typescript
   const session = learningAgent.stop();
   // session is now stored in 'session' variable
   ```

### Selectors Not Working on Replay

**Problem:** Recorded selectors fail during replay

**Solutions:**
1. Use stable selectors (IDs, data attributes)
   ```typescript
   // Good
   await learningAgent.recordClick('#submit-button');
   await learningAgent.recordClick('[data-testid="login"]');
   
   // Bad (auto-generated classes)
   await learningAgent.recordClick('.css-1a2b3c');
   ```

2. Add waits for dynamic content
   ```typescript
   await learningAgent.recordWait(2000, 'Wait for element to appear');
   ```

3. Use more robust selector strategies
   ```typescript
   // Multiple selector options
   await learningAgent.recordClick('#login, .login-button, [data-action="login"]');
   ```

---

## See Also

- [API Reference](./API.md) - Complete API documentation
- [Recipe Format Guide](./RECIPES.md) - Recipe structure and action types
- [Examples](../examples/learning-mode.ts) - Working example code

# Playwright Browser Automation

[![npm version](https://badge.fury.io/js/playwright-browser-automation.svg)](https://www.npmjs.com/package/playwright-browser-automation)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![Playwright](https://img.shields.io/badge/Playwright-1.40-green.svg)](https://playwright.dev/)

A production-ready browser automation library built on Playwright, featuring:

- 🎭 **Complete Browser Control** - Navigate, click, type, scroll, screenshot, and more
- 📚 **Learning Mode** - Record user interactions and replay them
- 📝 **Recipe System** - Save and manage automation workflows
- 🤖 **AI Integration** - Analyze web content with OpenAI/Kimi
- 🔧 **TypeScript** - Full type safety and IntelliSense support
- 🧪 **Well Tested** - Comprehensive test suite with high coverage

## Installation

```bash
npm install playwright-browser-automation
```

You'll also need to install Playwright browsers:

```bash
npx playwright install
```

## Quick Start

```typescript
import { BrowserController } from 'playwright-browser-automation';

async function main() {
  const controller = new BrowserController({
    headless: false,
    slowMo: 100,
  });

  try {
    await controller.launch('chromium');
    await controller.navigate('https://example.com');
    
    const title = await controller.getPageTitle();
    console.log(`Page title: ${title}`);
    
    await controller.screenshot({ path: 'screenshot.png' });
  } finally {
    await controller.close();
  }
}

main();
```

## Features

### Browser Control

```typescript
// Navigation
await controller.navigate('https://example.com');

// Interactions
await controller.click('#submit-button');
await controller.type('#username', 'john_doe');
await controller.select('#country', 'USA');
await controller.hover('.menu-item');

// Screenshots
await controller.screenshot({ path: 'page.png', fullPage: true });
await controller.screenshot({ selector: '#specific-element' });

// JavaScript execution
const result = await controller.evaluate(() => {
  return document.title;
});
```

### Learning Mode

Record user interactions and save them as reusable recipes:

```typescript
import { BrowserController, LearningAgent, RecipeManager } from 'playwright-browser-automation';

const controller = new BrowserController();
const learning = new LearningAgent(controller);
const recipes = new RecipeManager('./recipes');

await controller.launch();

// Start recording
learning.start('Login Flow');

// Perform actions
await controller.navigate('https://example.com/login');
await learning.recordNavigate('https://example.com/login');

await controller.type('#username', 'user');
await learning.recordType('#username', 'user');

// Stop and save
const session = learning.stop();
const recipe = await recipes.createFromSession(session, {
  name: 'Login Recipe',
  description: 'Automated login flow',
});
```

### Recipe Execution

Replay recorded actions:

```typescript
import { RecipeExecutor } from 'playwright-browser-automation';

const executor = new RecipeExecutor(controller);
const recipe = await recipes.load('recipe-id');

const result = await executor.execute(recipe);
console.log(`Executed ${result.actionsExecuted} actions`);
```

### AI Analysis

Analyze web content using AI:

```typescript
import { AIAnalyzer } from 'playwright-browser-automation';

const ai = new AIAnalyzer({
  provider: 'openai',
  apiKey: process.env.OPENAI_API_KEY,
});

// Extract structured data
const result = await ai.extractStructured(pageContent, {
  type: 'object',
  properties: {
    title: { type: 'string' },
    price: { type: 'number' },
  },
});

// Summarize content
const summary = await ai.summarize(pageContent, 100);

// Generate CSS selectors
const selector = await ai.generateSelector('Login button', pageHtml);
```

## Documentation

- [API Reference](./docs/API.md) - Complete API documentation
- [Learning Mode Guide](./docs/LEARNING_MODE.md) - How to record and replay actions
- [Recipe Format](./docs/RECIPES.md) - Recipe structure and management

## Examples

See the [examples](./examples) directory for complete working examples:

- `basic-usage.ts` - Basic browser automation
- `learning-mode.ts` - Recording user interactions
- `recipe-replay.ts` - Replaying saved recipes
- `ai-analysis.ts` - AI-powered content analysis

Run examples:

```bash
npm run dev -- examples/basic-usage.ts
```

## Configuration

### BrowserController Options

```typescript
interface BrowserConfig {
  headless?: boolean;        // Run in headless mode (default: true)
  slowMo?: number;           // Slow down operations by ms
  viewport?: {               // Browser viewport
    width: number;
    height: number;
  };
  userAgent?: string;        // Custom user agent
  proxy?: {                  // Proxy configuration
    server: string;
    username?: string;
    password?: string;
  };
  timeout?: number;          // Default timeout in ms (default: 30000)
}
```

## Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch
```

## Project Structure

```
playwright-browser-automation/
├── src/
│   ├── core/              # Core browser control
│   │   ├── BrowserController.ts
│   │   ├── BrowserSession.ts
│   │   └── BrowserActions.ts
│   ├── learning/          # Learning and recipe system
│   │   ├── LearningAgent.ts
│   │   ├── RecipeExecutor.ts
│   │   └── RecipeManager.ts
│   ├── ai/                # AI integration
│   │   ├── AIAnalyzer.ts
│   │   └── Prompts.ts
│   ├── types/             # TypeScript definitions
│   │   └── index.ts
│   └── index.ts           # Main exports
├── examples/              # Usage examples
├── tests/                 # Test suite
├── docs/                  # Documentation
└── recipes/               # Saved recipes
```

## Requirements

- Node.js >= 18.0.0
- Playwright browsers (installed via `npx playwright install`)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please ensure your code:
- Passes all tests
- Maintains or improves code coverage
- Follows the existing code style
- Includes appropriate documentation

## License

MIT © [Your Name](https://github.com/yourusername)

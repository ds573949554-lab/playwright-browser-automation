# Recipe Format Guide

Recipes are JSON files that define a sequence of browser automation actions. This guide covers the recipe structure, all action types, and best practices.

## Table of Contents

- [Recipe Structure](#recipe-structure)
- [Action Types](#action-types)
- [Variables](#variables)
- [Recipe Management](#recipe-management)
- [Best Practices](#best-practices)
- [Example Recipe](#example-recipe)

---

## Recipe Structure

A recipe is a JSON object with the following structure:

```json
{
  "id": "recipe_1234567890_abc123",
  "name": "Login Flow",
  "description": "Automated login workflow",
  "version": "1.0.0",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z",
  "actions": [
    {
      "id": "action_1",
      "type": "navigate",
      "url": "https://example.com/login",
      "timestamp": 1705315800000,
      "description": "Navigate to login page"
    },
    {
      "id": "action_2",
      "type": "type",
      "selector": "#username",
      "text": "{{username}}",
      "timestamp": 1705315801000,
      "description": "Enter username"
    }
  ],
  "config": {
    "headless": false,
    "slowMo": 100
  },
  "variables": {
    "username": "default_user",
    "password": "default_pass"
  },
  "metadata": {
    "author": "user@example.com",
    "tags": ["login", "authentication"],
    "category": "auth"
  }
}
```

### Recipe Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique identifier for the recipe |
| `name` | string | Yes | Human-readable name |
| `description` | string | Yes | Description of what the recipe does |
| `version` | string | Yes | Semantic version (e.g., "1.0.0") |
| `createdAt` | string | Yes | ISO 8601 timestamp of creation |
| `updatedAt` | string | Yes | ISO 8601 timestamp of last update |
| `actions` | array | Yes | Array of browser actions |
| `config` | object | No | Browser configuration overrides |
| `variables` | object | No | Default variable values |
| `metadata` | object | No | Additional metadata |

---

## Action Types

### navigate

Navigate to a URL.

```json
{
  "id": "nav_1",
  "type": "navigate",
  "url": "https://example.com",
  "waitUntil": "networkidle",
  "timestamp": 1705315800000,
  "description": "Navigate to example.com"
}
```

**Fields:**
- `url` (required): Target URL
- `waitUntil` (optional): When to consider navigation complete
  - `"load"` - Wait for load event
  - `"domcontentloaded"` - Wait for DOMContentLoaded
  - `"networkidle"` - Wait until network is idle (default)
  - `"commit"` - Wait for document to start loading

---

### click

Click an element.

```json
{
  "id": "click_1",
  "type": "click",
  "selector": "#submit-button",
  "options": {
    "button": "left",
    "clickCount": 1,
    "delay": 0,
    "force": false,
    "timeout": 30000
  },
  "timestamp": 1705315801000,
  "description": "Click submit button"
}
```

**Fields:**
- `selector` (required): CSS selector for the element
- `options.button` (optional): Mouse button (`"left"`, `"right"`, `"middle"`). Default: `"left"`
- `options.clickCount` (optional): Number of clicks. Default: `1`
- `options.delay` (optional): Delay between clicks in ms. Default: `0`
- `options.force` (optional): Bypass actionability checks. Default: `false`
- `options.timeout` (optional): Maximum time to wait in ms. Default: `30000`

---

### type

Type text into an input field.

```json
{
  "id": "type_1",
  "type": "type",
  "selector": "#username",
  "text": "john_doe",
  "options": {
    "delay": 0,
    "clearFirst": true,
    "timeout": 30000
  },
  "timestamp": 1705315802000,
  "description": "Enter username"
}
```

**Fields:**
- `selector` (required): CSS selector for the input element
- `text` (required): Text to type
- `options.delay` (optional): Delay between keystrokes in ms. Default: `0`
- `options.clearFirst` (optional): Clear field before typing. Default: `true`
- `options.timeout` (optional): Maximum time to wait in ms. Default: `30000`

---

### select

Select an option from a dropdown.

```json
{
  "id": "select_1",
  "type": "select",
  "selector": "#country",
  "value": "USA",
  "options": {
    "timeout": 30000
  },
  "timestamp": 1705315803000,
  "description": "Select country"
}
```

**Fields:**
- `selector` (required): CSS selector for the select element
- `value` (required): Option value(s) to select
  - String for single select: `"USA"`
  - Array for multi-select: `["red", "blue"]`
- `options.timeout` (optional): Maximum time to wait in ms. Default: `30000`

**Multi-select example:**
```json
{
  "type": "select",
  "selector": "#colors",
  "value": ["red", "blue"]
}
```

---

### scroll

Scroll the page or an element.

```json
{
  "id": "scroll_1",
  "type": "scroll",
  "direction": "down",
  "amount": 500,
  "timestamp": 1705315804000,
  "description": "Scroll down"
}
```

**Fields:**
- `direction` (required): Scroll direction
  - `"up"` - Scroll up
  - `"down"` - Scroll down (default)
  - `"left"` - Scroll left
  - `"right"` - Scroll right
- `amount` (optional): Pixels to scroll. Default: `500`
- `selector` (optional): Scroll specific element into view instead of page scroll

**Scroll to element:**
```json
{
  "type": "scroll",
  "direction": "down",
  "selector": "#footer",
  "description": "Scroll to footer"
}
```

---

### screenshot

Take a screenshot.

```json
{
  "id": "screenshot_1",
  "type": "screenshot",
  "options": {
    "path": "./screenshots/page.png",
    "fullPage": true,
    "type": "png",
    "quality": 90
  },
  "timestamp": 1705315805000,
  "description": "Take screenshot"
}
```

**Fields:**
- `options.path` (optional): File path to save screenshot
- `options.fullPage` (optional): Capture full page. Default: `false`
- `options.selector` (optional): CSS selector to capture specific element
- `options.type` (optional): Image format (`"png"` or `"jpeg"`). Default: `"png"`
- `options.quality` (optional): JPEG quality (0-100). Only for JPEG

**Element screenshot:**
```json
{
  "type": "screenshot",
  "options": {
    "selector": "#header",
    "path": "./screenshots/header.png"
  }
}
```

---

### wait

Wait for time or element state.

**Wait for duration:**
```json
{
  "id": "wait_1",
  "type": "wait",
  "duration": 2000,
  "timestamp": 1705315806000,
  "description": "Wait 2 seconds"
}
```

**Wait for element:**
```json
{
  "id": "wait_2",
  "type": "wait",
  "selector": "#results",
  "state": "visible",
  "timeout": 10000,
  "description": "Wait for results to appear"
}
```

**Fields:**
- `duration` (optional): Time to wait in milliseconds
- `selector` (optional): CSS selector to wait for
- `state` (optional): Element state to wait for
  - `"visible"` - Element is visible
  - `"hidden"` - Element is hidden
  - `"attached"` - Element is in DOM
  - `"detached"` - Element is not in DOM
- `timeout` (optional): Maximum time to wait in ms. Default: `30000`

---

### hover

Hover over an element.

```json
{
  "id": "hover_1",
  "type": "hover",
  "selector": ".dropdown-menu",
  "options": {
    "force": false,
    "timeout": 30000,
    "position": { "x": 10, "y": 10 }
  },
  "timestamp": 1705315807000,
  "description": "Hover over dropdown"
}
```

**Fields:**
- `selector` (required): CSS selector for the element
- `options.force` (optional): Bypass actionability checks. Default: `false`
- `options.timeout` (optional): Maximum time to wait in ms. Default: `30000`
- `options.position` (optional): Position within element `{ x: number, y: number }`

---

### focus

Focus an element.

```json
{
  "id": "focus_1",
  "type": "focus",
  "selector": "#input-field",
  "options": {
    "timeout": 30000
  },
  "timestamp": 1705315808000,
  "description": "Focus input field"
}
```

**Fields:**
- `selector` (required): CSS selector for the element
- `options.timeout` (optional): Maximum time to wait in ms. Default: `30000`

---

### press

Press a keyboard key.

```json
{
  "id": "press_1",
  "type": "press",
  "key": "Enter",
  "selector": "#search-input",
  "options": {
    "delay": 0,
    "timeout": 30000
  },
  "timestamp": 1705315809000,
  "description": "Press Enter in search"
}
```

**Fields:**
- `key` (required): Key to press (e.g., `"Enter"`, `"Tab"`, `"Control+a"`)
- `selector` (optional): CSS selector to focus before pressing key
- `options.delay` (optional): Delay after press in ms. Default: `0`
- `options.timeout` (optional): Maximum time to wait in ms. Default: `30000`

**Global key press (no selector):**
```json
{
  "type": "press",
  "key": "Control+a",
  "description": "Select all"
}
```

---

### evaluate

Execute JavaScript.

```json
{
  "id": "eval_1",
  "type": "evaluate",
  "script": "return document.title",
  "args": [],
  "timestamp": 1705315810000,
  "description": "Get page title"
}
```

**Fields:**
- `script` (required): JavaScript code to execute
- `args` (optional): Array of arguments to pass to the script
- `selector` (optional): CSS selector to execute script within element context

**With element context:**
```json
{
  "type": "evaluate",
  "selector": "#my-element",
  "script": "return element.textContent",
  "args": []
}
```

---

### download

Download a file.

```json
{
  "id": "download_1",
  "type": "download",
  "selector": "#download-link",
  "savePath": "./downloads",
  "options": {
    "timeout": 30000
  },
  "timestamp": 1705315811000,
  "description": "Download file"
}
```

**Fields:**
- `selector` (required): CSS selector for the download trigger element
- `savePath` (required): Directory to save the downloaded file
- `options.timeout` (optional): Maximum time to wait in ms. Default: `30000`

---

### upload

Upload file(s).

```json
{
  "id": "upload_1",
  "type": "upload",
  "selector": "#file-input",
  "files": ["./documents/report.pdf"],
  "options": {
    "timeout": 30000
  },
  "timestamp": 1705315812000,
  "description": "Upload document"
}
```

**Fields:**
- `selector` (required): CSS selector for the file input
- `files` (required): Array of file paths to upload
- `options.timeout` (optional): Maximum time to wait in ms. Default: `30000`

**Multiple files:**
```json
{
  "type": "upload",
  "selector": "#file-input",
  "files": ["./file1.pdf", "./file2.pdf"]
}
```

---

### iframe

Execute actions within an iframe.

```json
{
  "id": "iframe_1",
  "type": "iframe",
  "selector": "#my-iframe",
  "actions": [
    {
      "id": "iframe_action_1",
      "type": "click",
      "selector": "#button-inside-iframe",
      "timestamp": 1705315813000
    }
  ],
  "timestamp": 1705315813000,
  "description": "Interact with iframe"
}
```

**Fields:**
- `selector` (required): CSS selector for the iframe element
- `actions` (required): Array of actions to execute within the iframe

---

### extract

Extract data from elements.

```json
{
  "id": "extract_1",
  "type": "extract",
  "selector": ".price",
  "attribute": "data-value",
  "multiple": true,
  "timestamp": 1705315814000,
  "description": "Extract prices"
}
```

**Fields:**
- `selector` (required): CSS selector for the element(s)
- `attribute` (optional): Extract specific attribute value instead of text
- `property` (optional): Extract specific JavaScript property
- `multiple` (optional): Extract from all matching elements. Default: `false`

**Extract text (default):**
```json
{
  "type": "extract",
  "selector": "h1"
}
```

**Extract attribute:**
```json
{
  "type": "extract",
  "selector": "a",
  "attribute": "href",
  "multiple": true
}
```

**Extract property:**
```json
{
  "type": "extract",
  "selector": "input",
  "property": "value"
}
```

---

## Variables

Use `{{variableName}}` syntax for variable substitution in recipes.

### Defining Variables

```json
{
  "actions": [
    {
      "type": "type",
      "selector": "#username",
      "text": "{{username}}"
    },
    {
      "type": "type",
      "selector": "#password",
      "text": "{{password}}"
    },
    {
      "type": "navigate",
      "url": "https://{{subdomain}}.example.com"
    }
  ],
  "variables": {
    "username": "default_user",
    "password": "default_pass",
    "subdomain": "www"
  }
}
```

### Variable Substitution

Variables can be used in:
- `url` fields (navigate actions)
- `selector` fields
- `text` fields (type actions)
- `value` fields (select actions)

### Overriding Variables at Runtime

```typescript
const result = await executor.execute(recipe, {
  username: 'john_doe',
  password: 'secret123',
  subdomain: 'app'
});
```

Runtime variables override recipe defaults.

---

## Recipe Management

### Creating Recipes

#### From Learning Session

```typescript
import { RecipeManager } from 'playwright-browser-automation';

const manager = new RecipeManager('./recipes');

const recipe = await manager.createFromSession(session, {
  name: 'My Recipe',
  description: 'Description',
  category: 'category',
  tags: ['tag1', 'tag2'],
});
```

#### Manual Creation

```typescript
import { Recipe } from 'playwright-browser-automation';

const manualRecipe: Recipe = {
  id: 'custom_id',
  name: 'Manual Recipe',
  description: 'Created manually',
  version: '1.0.0',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  actions: [
    {
      id: 'action-1',
      type: 'navigate',
      url: 'https://example.com',
      timestamp: Date.now()
    }
  ],
  variables: {
    username: 'test'
  }
};

await manager.save(manualRecipe);
```

### Loading and Executing

```typescript
// Load recipe
const recipe = await manager.load('recipe_id');

// Execute
const executor = new RecipeExecutor(controller);
const result = await executor.execute(recipe);

console.log(`Success: ${result.success}`);
console.log(`Actions executed: ${result.actionsExecuted}`);
console.log(`Duration: ${result.duration}ms`);
```

### Listing Recipes

```typescript
// All recipes
const all = await manager.list();

// Filtered
const filtered = await manager.list({
  name: 'login',
  category: 'auth',
  tags: ['automation'],
});

// Results are sorted by updatedAt (newest first)
```

### Import/Export

```typescript
// Export
await manager.export('recipe_id', './backup/recipe.json');

// Import (creates new ID)
const imported = await manager.import('./recipe.json');
console.log(`Imported with new ID: ${imported.id}`);
```

### Duplicating Recipes

```typescript
const copy = await manager.duplicate('recipe_id', 'Copy of Recipe');
```

### Updating Recipes

```typescript
const updated = await manager.update('recipe_id', {
  name: 'New Name',
  description: 'Updated description',
  version: '1.1.0'
});
```

---

## Best Practices

### 1. Use Meaningful IDs

Action IDs should be descriptive:

```json
{ 
  "id": "navigate_to_login", 
  "type": "navigate",
  "url": "https://example.com/login"
}
```

### 2. Add Descriptions

Every action should have a description:

```json
{ 
  "type": "click", 
  "selector": "#submit",
  "description": "Click submit button"
}
```

### 3. Use Variables

Don't hardcode credentials or dynamic values:

```json
// Good
{ "type": "type", "selector": "#username", "text": "{{username}}" }

// Bad
{ "type": "type", "selector": "#username", "text": "john_doe" }
```

### 4. Include Waits

Add waits after async operations:

```json
[
  { "type": "click", "selector": "#load" },
  { "type": "wait", "duration": 2000, "description": "Wait for data" }
]
```

### 5. Version Your Recipes

Update version when making changes:

```json
{ "version": "1.1.0" }
```

### 6. Use Stable Selectors

Prefer IDs and data attributes:

```json
// Good
{ "selector": "#submit-button" }
{ "selector": "[data-testid='login']" }

// Bad (auto-generated classes)
{ "selector": ".css-1a2b3c" }
```

### 7. Group Related Actions

Use comments (descriptions) to group actions:

```json
[
  { "description": "=== LOGIN ===" },
  { "type": "navigate", "url": "https://example.com/login" },
  { "type": "type", "selector": "#username", "text": "{{username}}" },
  { "type": "type", "selector": "#password", "text": "{{password}}" },
  { "type": "click", "selector": "#login-button" },
  { "description": "=== SEARCH ===" },
  { "type": "wait", "duration": 2000 },
  { "type": "type", "selector": "#search", "text": "{{query}}" },
  { "type": "click", "selector": "#search-button" }
]
```

---

## Example Recipe

Here's a complete example recipe for a login and search workflow:

```json
{
  "id": "recipe_login_search_001",
  "name": "Login and Search",
  "description": "Complete login and product search workflow",
  "version": "1.0.0",
  "createdAt": "2024-01-15T10:00:00Z",
  "updatedAt": "2024-01-15T10:00:00Z",
  "actions": [
    {
      "id": "navigate_login",
      "type": "navigate",
      "url": "https://example.com/login",
      "waitUntil": "networkidle",
      "timestamp": 1705312200000,
      "description": "Navigate to login page"
    },
    {
      "id": "screenshot_login_page",
      "type": "screenshot",
      "options": {
        "path": "./screenshots/login.png"
      },
      "timestamp": 1705312201000,
      "description": "Screenshot login page"
    },
    {
      "id": "type_username",
      "type": "type",
      "selector": "#username",
      "text": "{{username}}",
      "options": { "clearFirst": true },
      "timestamp": 1705312202000,
      "description": "Enter username"
    },
    {
      "id": "type_password",
      "type": "type",
      "selector": "#password",
      "text": "{{password}}",
      "options": { "clearFirst": true },
      "timestamp": 1705312203000,
      "description": "Enter password"
    },
    {
      "id": "click_login",
      "type": "click",
      "selector": "#login-button",
      "timestamp": 1705312204000,
      "description": "Click login button"
    },
    {
      "id": "wait_after_login",
      "type": "wait",
      "duration": 2000,
      "timestamp": 1705312205000,
      "description": "Wait for login to complete"
    },
    {
      "id": "type_search",
      "type": "type",
      "selector": "#search-input",
      "text": "{{searchQuery}}",
      "timestamp": 1705312207000,
      "description": "Enter search query"
    },
    {
      "id": "click_search",
      "type": "click",
      "selector": "#search-button",
      "timestamp": 1705312208000,
      "description": "Submit search"
    },
    {
      "id": "wait_results",
      "type": "wait",
      "selector": ".search-results",
      "state": "visible",
      "timeout": 10000,
      "timestamp": 1705312209000,
      "description": "Wait for search results"
    },
    {
      "id": "extract_results",
      "type": "extract",
      "selector": ".search-result-item",
      "multiple": true,
      "timestamp": 1705312210000,
      "description": "Extract search results"
    },
    {
      "id": "screenshot_results",
      "type": "screenshot",
      "options": {
        "path": "./screenshots/search-results.png",
        "fullPage": true
      },
      "timestamp": 1705312211000,
      "description": "Screenshot search results"
    }
  ],
  "config": {
    "headless": false,
    "slowMo": 500,
    "viewport": {
      "width": 1280,
      "height": 720
    },
    "timeout": 30000
  },
  "variables": {
    "username": "default_user",
    "password": "default_pass",
    "searchQuery": "laptops"
  },
  "metadata": {
    "author": "automation@example.com",
    "tags": ["login", "search", "e-commerce"],
    "category": "user-flow"
  }
}
```

### Executing the Example

```typescript
import { BrowserController, RecipeExecutor, RecipeManager } from 'playwright-browser-automation';

async function runRecipe() {
  const controller = new BrowserController();
  const executor = new RecipeExecutor(controller);
  const manager = new RecipeManager('./recipes');

  await controller.launch();

  const recipe = await manager.load('recipe_login_search_001');

  // Execute with custom variables
  const result = await executor.execute(recipe, {
    username: 'john_doe',
    password: 'secret123',
    searchQuery: 'smartphones'
  });

  console.log(`Success: ${result.success}`);
  console.log(`Actions: ${result.actionsExecuted}/${result.actionsExecuted + result.actionsFailed}`);

  await controller.close();
}

runRecipe();
```

---

## See Also

- [API Reference](./API.md) - Complete API documentation
- [Learning Mode Guide](./LEARNING_MODE.md) - Recording user interactions
- [Examples](../examples/recipe-replay.ts) - Working example code

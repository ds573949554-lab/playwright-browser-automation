# API Reference

Complete API documentation for the Playwright Browser Automation library.

## Table of Contents

- [BrowserController](#browsercontroller)
- [LearningAgent](#learningagent)
- [RecipeExecutor](#recipeexecutor)
- [RecipeManager](#recipemanager)
- [AIAnalyzer](#aianalyzer)
- [Types](#types)

---

## BrowserController

Main class for browser automation. Provides methods for controlling browser instances and executing actions.

### Constructor

```typescript
new BrowserController(config?: BrowserConfig)
```

**Parameters:**
- `config` (optional): Browser configuration options

**Example:**
```typescript
const controller = new BrowserController({
  headless: false,
  slowMo: 100,
  viewport: { width: 1280, height: 720 }
});
```

### Methods

#### launch(browserType?)

Launch the browser.

```typescript
await controller.launch('chromium'); // or 'firefox', 'webkit'
```

**Parameters:**
- `browserType` (optional): Browser engine to use. Default: `'chromium'`

**Returns:** `Promise<void>`

**Throws:**
- `BrowserAutomationError` if browser fails to launch

---

#### close()

Close the browser and clean up resources.

```typescript
await controller.close();
```

**Returns:** `Promise<void>`

---

#### navigate(url, options?)

Navigate to a URL.

```typescript
await controller.navigate('https://example.com', {
  waitUntil: 'networkidle', // 'load' | 'domcontentloaded' | 'networkidle' | 'commit'
});
```

**Parameters:**
- `url`: Target URL to navigate to
- `options.waitUntil` (optional): When to consider navigation complete

**Returns:** `Promise<ActionResult>`

---

#### click(selector, options?)

Click an element.

```typescript
await controller.click('#button', {
  button: 'left',    // 'left' | 'right' | 'middle'
  clickCount: 1,
  delay: 0,
  force: false,
  timeout: 30000,
});
```

**Parameters:**
- `selector`: CSS selector for the element
- `options.button` (optional): Mouse button to use
- `options.clickCount` (optional): Number of clicks
- `options.delay` (optional): Delay between clicks in ms
- `options.force` (optional): Bypass actionability checks
- `options.timeout` (optional): Maximum time to wait

**Returns:** `Promise<ActionResult>`

---

#### type(selector, text, options?)

Type text into an input field.

```typescript
await controller.type('#input', 'Hello World', {
  clearFirst: true,  // Clear field before typing
  delay: 0,          // Delay between keystrokes
});
```

**Parameters:**
- `selector`: CSS selector for the input element
- `text`: Text to type
- `options.clearFirst` (optional): Clear field before typing. Default: `true`
- `options.delay` (optional): Delay between keystrokes in ms
- `options.timeout` (optional): Maximum time to wait

**Returns:** `Promise<ActionResult>`

---

#### select(selector, value)

Select an option from a dropdown.

```typescript
await controller.select('#country', 'USA');
await controller.select('#colors', ['red', 'blue']); // Multi-select
```

**Parameters:**
- `selector`: CSS selector for the select element
- `value`: Option value(s) to select

**Returns:** `Promise<ActionResult>`

---

#### scroll(direction, amount?)

Scroll the page.

```typescript
await controller.scroll('down', 500);
await controller.scroll('up');
```

**Parameters:**
- `direction`: Scroll direction (`'up'`, `'down'`, `'left'`, `'right'`)
- `amount` (optional): Pixels to scroll. Default: `500`

**Returns:** `Promise<ActionResult>`

---

#### screenshot(options?)

Take a screenshot.

```typescript
// Full page screenshot
await controller.screenshot({ path: 'page.png', fullPage: true });

// Element screenshot
await controller.screenshot({ selector: '#header', path: 'header.png' });
```

**Parameters:**
- `options.path` (optional): File path to save screenshot
- `options.fullPage` (optional): Capture full page. Default: `false`
- `options.selector` (optional): Capture specific element only
- `options.type` (optional): Image format (`'png'` | `'jpeg'`)
- `options.quality` (optional): JPEG quality (0-100)

**Returns:** `Promise<ActionResult>` - Result data contains base64-encoded image

---

#### wait(duration)
#### wait(selector, state?)

Wait for time or element state.

```typescript
await controller.wait(2000); // Wait 2 seconds
await controller.wait('#element', 'visible'); // Wait for element
```

**Parameters (overload 1):**
- `duration`: Time to wait in milliseconds

**Parameters (overload 2):**
- `selector`: CSS selector to wait for
- `state` (optional): Element state (`'visible'`, `'hidden'`, `'attached'`, `'detached'`)

**Returns:** `Promise<ActionResult>`

---

#### hover(selector)

Hover over an element.

```typescript
await controller.hover('.dropdown');
```

**Parameters:**
- `selector`: CSS selector for the element

**Returns:** `Promise<ActionResult>`

---

#### press(key)

Press a keyboard key.

```typescript
await controller.press('Enter');
await controller.press('Control+a');
```

**Parameters:**
- `key`: Key to press (e.g., `'Enter'`, `'Tab'`, `'Control+a'`)

**Returns:** `Promise<ActionResult>`

---

#### evaluate(script, args?)

Execute JavaScript in the browser.

```typescript
const title = await controller.evaluate<string>(() => document.title);

const sum = await controller.evaluate<number>(`
  return args[0] + args[1];
`, [5, 10]);
```

**Parameters:**
- `script`: JavaScript code to execute
- `args` (optional): Arguments to pass to the script

**Returns:** `Promise<T>` - Result of the script execution

**Type Parameter:**
- `T`: Expected return type

---

#### extractText(selector, multiple?)

Extract text content from elements.

```typescript
const text = await controller.extractText('#content');
const items = await controller.extractText('.item', true); // Multiple elements
```

**Parameters:**
- `selector`: CSS selector for the element(s)
- `multiple` (optional): Extract from all matching elements

**Returns:** `Promise<ActionResult>`

---

#### getPageTitle()

Get the current page title.

```typescript
const title = await controller.getPageTitle();
```

**Returns:** `Promise<string>`

---

#### getPageUrl()

Get the current page URL.

```typescript
const url = await controller.getPageUrl();
```

**Returns:** `Promise<string>`

---

#### getElementInfo(selector)

Get detailed information about an element.

```typescript
const info = await controller.getElementInfo('#button');
// Returns: { tag, id, class, text, attributes, selector, boundingBox }
```

**Parameters:**
- `selector`: CSS selector for the element

**Returns:** `Promise<ElementInfo | null>`

**ElementInfo Structure:**
```typescript
interface ElementInfo {
  tag: string;
  id?: string;
  class?: string;
  text?: string;
  attributes: Record<string, string>;
  selector: string;
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}
```

---

#### executeAction(action)

Execute a single browser action.

```typescript
const result = await controller.executeAction({
  id: 'action-1',
  type: 'click',
  selector: '#button',
  timestamp: Date.now()
});
```

**Parameters:**
- `action`: BrowserAction to execute

**Returns:** `Promise<ActionResult>`

---

#### executeActions(actions)

Execute multiple browser actions in sequence.

```typescript
const results = await controller.executeActions([
  { id: '1', type: 'navigate', url: 'https://example.com', timestamp: Date.now() },
  { id: '2', type: 'click', selector: '#button', timestamp: Date.now() }
]);
```

**Parameters:**
- `actions`: Array of BrowserAction to execute

**Returns:** `Promise<ActionResult[]>`

---

#### isConnected()

Check if browser is connected.

```typescript
if (controller.isConnected()) {
  // Browser is ready
}
```

**Returns:** `boolean`

---

### Events

The BrowserController emits events during action execution.

#### action:start

Emitted when an action starts.

```typescript
controller.on('action:start', ({ action, index }) => {
  console.log(`Starting action ${index}: ${action.type}`);
});
```

**Event Data:**
- `action`: The action being executed
- `index`: Action index in sequence

---

#### action:complete

Emitted when an action completes successfully.

```typescript
controller.on('action:complete', ({ action, result, index }) => {
  console.log(`Action ${index} completed: ${result.success}`);
});
```

**Event Data:**
- `action`: The executed action
- `result`: ActionResult with execution details
- `index`: Action index in sequence

---

#### action:error

Emitted when an action fails.

```typescript
controller.on('action:error', ({ action, error, index }) => {
  console.error(`Action ${index} failed:`, error);
});
```

**Event Data:**
- `action`: The action that failed
- `error`: Error object
- `index`: Action index in sequence

---

#### Event Handling Methods

```typescript
// Subscribe to event
controller.on('action:start', handler);

// Unsubscribe from event
controller.off('action:start', handler);
```

---

## LearningAgent

Record and manage user interactions for creating reusable automation recipes.

### Constructor

```typescript
new LearningAgent(controller: BrowserController, options?: LearningOptions)
```

**Parameters:**
- `controller`: BrowserController instance
- `options` (optional): Learning configuration

**LearningOptions:**
```typescript
interface LearningOptions {
  captureScreenshots?: boolean;  // Capture screenshots during recording
  captureConsole?: boolean;      // Capture console logs
  captureNetwork?: boolean;      // Capture network requests
  ignoreSelectors?: string[];    // Selectors to ignore
}
```

---

### Methods

#### start(name)

Start a learning session.

```typescript
const session = learningAgent.start('Login Flow');
console.log(`Session ID: ${session.id}`);
```

**Parameters:**
- `name`: Name for the learning session

**Returns:** `LearningSession`

---

#### stop()

Stop the learning session.

```typescript
const session = learningAgent.stop();
if (session) {
  console.log(`Recorded ${session.actions.length} actions`);
}
```

**Returns:** `LearningSession | null`

---

#### isRecording()

Check if currently recording.

```typescript
if (learningAgent.isRecording()) {
  console.log('Currently recording...');
}
```

**Returns:** `boolean`

---

#### getSession()

Get current session information.

```typescript
const session = learningAgent.getSession();
```

**Returns:** `LearningSession | null`

---

#### recordAction(action)

Manually record an action.

```typescript
learningAgent.recordAction({
  id: 'action-1',
  type: 'click',
  selector: '#button',
  timestamp: Date.now(),
  description: 'Click submit button'
});
```

**Parameters:**
- `action`: BrowserAction to record

---

#### recordNavigate(url, description?)

Record a navigation action.

```typescript
await learningAgent.recordNavigate('https://example.com', 'Go to homepage');
```

**Parameters:**
- `url`: URL to navigate to
- `description` (optional): Action description

---

#### recordClick(selector, description?)

Record a click action.

```typescript
await learningAgent.recordClick('#submit', 'Click submit button');
```

**Parameters:**
- `selector`: CSS selector for element
- `description` (optional): Action description

---

#### recordType(selector, text, description?)

Record a text input action.

```typescript
await learningAgent.recordType('#username', 'john_doe', 'Enter username');
```

**Parameters:**
- `selector`: CSS selector for input
- `text`: Text to type
- `description` (optional): Action description

---

#### recordSelect(selector, value, description?)

Record a selection action.

```typescript
await learningAgent.recordSelect('#country', 'USA', 'Select country');
```

**Parameters:**
- `selector`: CSS selector for select element
- `value`: Value to select
- `description` (optional): Action description

---

#### recordScroll(direction, description?)

Record a scroll action.

```typescript
await learningAgent.recordScroll('down', 'Scroll down to see more');
```

**Parameters:**
- `direction`: Scroll direction
- `description` (optional): Action description

---

#### recordWait(duration, description?)

Record a wait action.

```typescript
await learningAgent.recordWait(2000, 'Wait for page load');
```

**Parameters:**
- `duration`: Time to wait in milliseconds
- `description` (optional): Action description

---

#### recordExtract(selector, description?)

Record a data extraction action.

```typescript
await learningAgent.recordExtract('#results', 'Extract search results');
```

**Parameters:**
- `selector`: CSS selector for element
- `description` (optional): Action description

---

## RecipeExecutor

Execute recorded recipes with support for variable substitution.

### Constructor

```typescript
new RecipeExecutor(controller: BrowserController)
```

**Parameters:**
- `controller`: BrowserController instance

---

### Methods

#### execute(recipe, variables?)

Execute a recipe with optional variable substitution.

```typescript
const result = await executor.execute(recipe, {
  username: 'john_doe',
  password: 'secret',
});

console.log(result.success);
console.log(result.actionsExecuted);
console.log(result.duration);
```

**Parameters:**
- `recipe`: Recipe to execute
- `variables` (optional): Variables to substitute in recipe

**Returns:** `Promise<RecipeExecutionResult>`

**RecipeExecutionResult:**
```typescript
interface RecipeExecutionResult {
  success: boolean;
  recipeId: string;
  startTime: string;
  endTime: string;
  duration: number;
  actionsExecuted: number;
  actionsFailed: number;
  results: ActionResult[];
  error?: string;
}
```

---

#### stop()

Stop the current execution.

```typescript
executor.stop();
```

---

#### isRunning()

Check if a recipe is currently executing.

```typescript
if (executor.isRunning()) {
  console.log('Recipe is running...');
}
```

**Returns:** `boolean`

---

## RecipeManager

Manage saved recipes with CRUD operations, filtering, and import/export.

### Constructor

```typescript
new RecipeManager(recipesDir?: string)
```

**Parameters:**
- `recipesDir` (optional): Directory to store recipes. Default: `'./recipes'`

---

### Methods

#### initialize()

Initialize the recipes directory.

```typescript
await recipeManager.initialize();
```

**Returns:** `Promise<void>`

---

#### createFromSession(session, metadata)

Create a recipe from a learning session.

```typescript
const recipe = await recipeManager.createFromSession(session, {
  name: 'Login Flow',
  description: 'Automated login',
  category: 'authentication',
  tags: ['login', 'auth'],
});
```

**Parameters:**
- `session`: LearningSession with recorded actions
- `metadata.name`: Recipe name
- `metadata.description`: Recipe description
- `metadata.category` (optional): Recipe category
- `metadata.tags` (optional): Recipe tags

**Returns:** `Promise<Recipe>`

---

#### save(recipe)

Save a recipe to disk.

```typescript
await recipeManager.save(recipe);
```

**Parameters:**
- `recipe`: Recipe to save

**Returns:** `Promise<void>`

---

#### load(recipeId)

Load a recipe by ID.

```typescript
const recipe = await recipeManager.load('recipe-id');
```

**Parameters:**
- `recipeId`: Recipe identifier

**Returns:** `Promise<Recipe>`

**Throws:**
- `BrowserAutomationError` if recipe not found

---

#### delete(recipeId)

Delete a recipe.

```typescript
await recipeManager.delete('recipe-id');
```

**Parameters:**
- `recipeId`: Recipe identifier

**Returns:** `Promise<void>`

---

#### list(filter?)

List all recipes with optional filtering.

```typescript
// All recipes
const recipes = await recipeManager.list();

// Filtered
const filtered = await recipeManager.list({
  name: 'login',
  category: 'authentication',
  tags: ['auth'],
});
```

**Parameters:**
- `filter.name` (optional): Filter by name (partial match)
- `filter.category` (optional): Filter by category
- `filter.tags` (optional): Filter by tags (any match)

**Returns:** `Promise<Recipe[]>`

---

#### export(recipeId, exportPath)

Export a recipe to a file.

```typescript
await recipeManager.export('recipe-id', './backup/recipe.json');
```

**Parameters:**
- `recipeId`: Recipe identifier
- `exportPath`: Destination file path

**Returns:** `Promise<void>`

---

#### import(importPath)

Import a recipe from a file.

```typescript
const recipe = await recipeManager.import('./recipe.json');
```

**Parameters:**
- `importPath`: Path to recipe file

**Returns:** `Promise<Recipe>` - Imported recipe with new ID

---

#### duplicate(recipeId, newName?)

Duplicate a recipe.

```typescript
const copy = await recipeManager.duplicate('recipe-id', 'Copy of Recipe');
```

**Parameters:**
- `recipeId`: Recipe identifier
- `newName` (optional): Name for the copy

**Returns:** `Promise<Recipe>`

---

#### update(recipeId, updates)

Update a recipe.

```typescript
const updated = await recipeManager.update('recipe-id', {
  name: 'New Name',
  description: 'Updated description',
});
```

**Parameters:**
- `recipeId`: Recipe identifier
- `updates`: Partial recipe data to update

**Returns:** `Promise<Recipe>`

---

## AIAnalyzer

AI-powered content analysis using OpenAI or compatible APIs.

### Constructor

```typescript
new AIAnalyzer(config: AIConfig)
```

**Parameters:**
- `config`: AI configuration

**AIConfig:**
```typescript
interface AIConfig {
  provider: 'openai' | 'kimi' | 'custom';
  apiKey: string;
  baseUrl?: string;      // For custom endpoints
  model?: string;        // Default: 'gpt-4'
  temperature?: number;  // Default: 0.3
  maxTokens?: number;    // Default: 2000
}
```

---

### Methods

#### analyze(request)

General analysis method.

```typescript
const result = await ai.analyze({
  type: 'extract', // 'extract' | 'summarize' | 'analyze' | 'custom'
  content: pageContent,
  schema: { /* JSON schema */ },
  prompt: 'Custom prompt' // For 'custom' type
});
```

**Parameters:**
- `request.type`: Analysis type
- `request.content`: Content to analyze
- `request.schema` (optional): JSON schema for extraction
- `request.prompt` (optional): Custom prompt for 'custom' type

**Returns:** `Promise<AIAnalysisResult>`

**AIAnalysisResult:**
```typescript
interface AIAnalysisResult {
  success: boolean;
  data?: unknown;
  error?: string;
  tokensUsed?: number;
  model?: string;
}
```

---

#### extractStructured(content, schema)

Extract structured data from content.

```typescript
interface Product {
  name: string;
  price: number;
  description: string;
}

const result = await ai.extractStructured<Product>(content, {
  type: 'object',
  properties: {
    name: { type: 'string' },
    price: { type: 'number' },
    description: { type: 'string' }
  }
});

if (result.success) {
  const product: Product = result.data;
}
```

**Parameters:**
- `content`: Content to extract from
- `schema`: JSON schema defining the structure

**Returns:** `Promise<AIAnalysisResult & { data?: T }>`

**Type Parameter:**
- `T`: Expected data type

---

#### summarize(content, maxLength?)

Summarize content.

```typescript
const result = await ai.summarize(content, 100);
if (result.success) {
  console.log(result.data); // Summary text
}
```

**Parameters:**
- `content`: Content to summarize
- `maxLength` (optional): Approximate word limit

**Returns:** `Promise<AIAnalysisResult>`

---

#### findElements(html, elementType)

Find elements in HTML using AI.

```typescript
const result = await ai.findElements(html, 'button');
if (result.success) {
  const buttons = result.data; // Array of element info
}
```

**Parameters:**
- `html`: HTML content to search
- `elementType`: Type of elements to find

**Returns:** `Promise<AIAnalysisResult>`

---

#### generateSelector(description, html)

Generate a CSS selector from description.

```typescript
const selector = await ai.generateSelector('Login button', html);
if (selector) {
  await controller.click(selector);
}
```

**Parameters:**
- `description`: Natural language description of element
- `html`: Page HTML context

**Returns:** `Promise<string | null>`

---

#### classifyPage(title, url, content)

Classify a web page.

```typescript
const result = await ai.classifyPage(title, url, content);
if (result.success) {
  const classification = result.data;
  // { pageType: 'product', purpose: 'e-commerce', ... }
}
```

**Parameters:**
- `title`: Page title
- `url`: Page URL
- `content`: Page content

**Returns:** `Promise<AIAnalysisResult>`

---

#### suggestNextAction(context, goal)

Suggest the next automation action.

```typescript
const result = await ai.suggestNextAction({
  title: 'Product Page',
  url: 'https://example.com/product',
  availableElements: [/* element info */]
}, 'Add to cart');

if (result.success) {
  const suggestion = result.data;
  // { action: 'click', selector: '#add-to-cart', confidence: 0.95 }
}
```

**Parameters:**
- `context.title`: Page title
- `context.url`: Page URL
- `context.availableElements`: Available elements on page
- `goal`: Automation goal

**Returns:** `Promise<AIAnalysisResult>`

---

#### validateSelector(selector, html)

Validate if a selector would match elements.

```typescript
const isValid = await ai.validateSelector('#submit-button', html);
```

**Parameters:**
- `selector`: CSS selector to validate
- `html`: HTML context

**Returns:** `Promise<boolean>`

---

## Types

### BrowserConfig

Configuration options for browser initialization.

```typescript
interface BrowserConfig {
  headless?: boolean;                    // Default: true
  slowMo?: number;                       // Slow down by ms
  viewport?: { width: number; height: number };
  userAgent?: string;
  proxy?: {
    server: string;
    username?: string;
    password?: string;
  };
  timeout?: number;                      // Default: 30000
}
```

---

### Recipe

Recipe structure for automation workflows.

```typescript
interface Recipe {
  id: string;
  name: string;
  description: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  actions: BrowserAction[];
  config?: BrowserConfig;
  variables?: Record<string, unknown>;
  metadata?: {
    author?: string;
    tags?: string[];
    category?: string;
  };
}
```

---

### BrowserAction

Union type of all possible actions.

```typescript
type BrowserAction =
  | NavigateAction
  | ClickAction
  | TypeAction
  | SelectAction
  | ScrollAction
  | ScreenshotAction
  | WaitAction
  | HoverAction
  | FocusAction
  | PressAction
  | EvaluateAction
  | DownloadAction
  | UploadAction
  | IframeAction
  | ExtractAction;
```

See [Recipe Format Guide](./RECIPES.md) for detailed action specifications.

---

### ActionResult

Result of executing a browser action.

```typescript
interface ActionResult {
  actionId: string;
  actionType: ActionType;
  success: boolean;
  duration: number;
  data?: unknown;
  error?: string;
  screenshot?: string;
}
```

---

### LearningSession

Learning session information.

```typescript
interface LearningSession {
  id: string;
  name: string;
  startTime: string;
  endTime?: string;
  actions: BrowserAction[];
  isRecording: boolean;
}
```

---

### BrowserAutomationError

Custom error class for browser automation.

```typescript
class BrowserAutomationError extends Error {
  code: string;
  action?: BrowserAction;
  cause?: Error;
}
```

**Error Codes:**
- `BROWSER_LAUNCH_ERROR`: Failed to launch browser
- `BROWSER_NOT_INITIALIZED`: Browser not launched
- `PAGE_NOT_INITIALIZED`: Page not available
- `CONTEXT_NOT_INITIALIZED`: Context not available
- `BROWSER_NOT_LAUNCHED`: Browser not launched
- `UNKNOWN_ACTION_TYPE`: Invalid action type
- `RECIPE_LOAD_ERROR`: Failed to load recipe
- `RECIPE_DELETE_ERROR`: Failed to delete recipe

---

### Event Types

```typescript
interface BrowserEventMap {
  'action:start': { action: BrowserAction; index: number };
  'action:complete': { action: BrowserAction; result: ActionResult; index: number };
  'action:error': { action: BrowserAction; error: Error; index: number };
  'recipe:start': { recipe: Recipe };
  'recipe:complete': { recipe: Recipe; result: RecipeExecutionResult };
  'recipe:error': { recipe: Recipe; error: Error };
  'learning:start': { session: LearningSession };
  'learning:action': { action: BrowserAction; session: LearningSession };
  'learning:stop': { session: LearningSession };
}
```

---

## See Also

- [Learning Mode Guide](./LEARNING_MODE.md)
- [Recipe Format Guide](./RECIPES.md)
- [Examples](../examples/)

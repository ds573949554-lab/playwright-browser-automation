// examples/basic-usage.ts

import { BrowserController } from '../src';

async function basicUsageExample() {
  const controller = new BrowserController({
    headless: false,
    slowMo: 100,
  });

  try {
    // Launch browser
    console.log('Launching browser...');
    await controller.launch('chromium');

    // Navigate to a website
    console.log('Navigating to example.com...');
    await controller.navigate('https://example.com');

    // Get page info
    const title = await controller.getPageTitle();
    const url = await controller.getPageUrl();
    console.log(`Page title: ${title}`);
    console.log(`Page URL: ${url}`);

    // Take a screenshot
    console.log('Taking screenshot...');
    await controller.screenshot({ path: './screenshots/example.png', fullPage: true });

    // Example with form interaction (if available)
    // await controller.type('#username', 'testuser');
    // await controller.type('#password', 'testpass');
    // await controller.click('#submit');

    console.log('Basic usage example completed!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await controller.close();
  }
}

// Run if executed directly
if (require.main === module) {
  basicUsageExample();
}

export { basicUsageExample };

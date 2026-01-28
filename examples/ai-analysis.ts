// examples/ai-analysis.ts

import { BrowserController, AIAnalyzer } from '../src';

async function aiAnalysisExample() {
  // Check for API key
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.log('Please set OPENAI_API_KEY environment variable');
    console.log('Example: export OPENAI_API_KEY=your-api-key');
    return;
  }

  const controller = new BrowserController({
    headless: false,
  });

  const aiAnalyzer = new AIAnalyzer({
    provider: 'openai',
    apiKey,
    model: 'gpt-4',
  });

  try {
    // Launch browser
    console.log('Launching browser...');
    await controller.launch('chromium');

    // Navigate to a website
    console.log('Navigating to example.com...');
    await controller.navigate('https://example.com');

    // Extract page content
    console.log('Extracting page content...');
    const pageContent = await controller.evaluate<string>(`
      return document.body.innerText;
    `);

    // Summarize the content
    console.log('Summarizing content with AI...');
    const summaryResult = await aiAnalyzer.summarize(pageContent, 100);
    
    if (summaryResult.success) {
      console.log('\n--- Page Summary ---');
      console.log(summaryResult.data);
    } else {
      console.log('Failed to summarize:', summaryResult.error);
    }

    // Extract structured data
    console.log('\nExtracting structured data...');
    const extractResult = await aiAnalyzer.extractStructured(
      pageContent,
      {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          links: { 
            type: 'array',
            items: { type: 'string' }
          },
        }
      }
    );

    if (extractResult.success) {
      console.log('\n--- Extracted Data ---');
      console.log(JSON.stringify(extractResult.data, null, 2));
    } else {
      console.log('Failed to extract:', extractResult.error);
    }

    // Get page HTML for element analysis
    const html = await controller.evaluate<string>(`
      return document.documentElement.outerHTML;
    `);

    // Find all links on the page
    console.log('\nFinding all links with AI...');
    const linksResult = await aiAnalyzer.findElements(html, 'link');
    
    if (linksResult.success) {
      console.log('\n--- Links Found ---');
      console.log(JSON.stringify(linksResult.data, null, 2));
    }

    // Classify the page
    const title = await controller.getPageTitle();
    const url = await controller.getPageUrl();
    
    console.log('\nClassifying page...');
    const classificationResult = await aiAnalyzer.classifyPage(title, url, pageContent);
    
    if (classificationResult.success) {
      console.log('\n--- Page Classification ---');
      console.log(JSON.stringify(classificationResult.data, null, 2));
    }

    console.log('\nAI analysis example completed!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await controller.close();
  }
}

// Run if executed directly
if (require.main === module) {
  aiAnalysisExample();
}

export { aiAnalysisExample };

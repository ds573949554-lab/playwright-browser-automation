// src/ai/AIAnalyzer.ts

import OpenAI from 'openai';
import {
  AIConfig,
  AIAnalysisRequest,
  AIAnalysisResult,
  ElementInfo,
} from '../types';
import { Prompts, SystemPrompts } from './Prompts';

export class AIAnalyzer {
  private client: OpenAI | null = null;
  private config: AIConfig;

  constructor(config: AIConfig) {
    this.config = {
      model: 'gpt-4',
      temperature: 0.3,
      maxTokens: 2000,
      ...config,
    };

    this.initializeClient();
  }

  private initializeClient(): void {
    const clientConfig = {
      apiKey: this.config.apiKey,
      baseURL: this.config.baseUrl,
    };

    this.client = new OpenAI(clientConfig);
  }

  async analyze(request: AIAnalysisRequest): Promise<AIAnalysisResult> {
    if (!this.client) {
      return {
        success: false,
        error: 'AI client not initialized',
      };
    }

    try {
      let prompt: string;
      
      switch (request.type) {
        case 'extract':
          prompt = Prompts.extract(request.content, request.schema);
          break;
        case 'summarize':
          prompt = Prompts.summarize(request.content);
          break;
        case 'analyze':
          prompt = Prompts.analyze(request.content, request.prompt || 'general');
          break;
        default:
          prompt = request.prompt || request.content;
      }

      const response = await this.client.chat.completions.create({
        model: this.config.model!,
        messages: [
          { role: 'system', content: SystemPrompts.default },
          { role: 'user', content: prompt },
        ],
        temperature: this.config.temperature,
        max_tokens: this.config.maxTokens,
      });

      const content = response.choices[0]?.message?.content || '';
      
      // Try to parse as JSON if it looks like JSON
      let data: unknown;
      try {
        if (content.trim().startsWith('{') || content.trim().startsWith('[')) {
          data = JSON.parse(content);
        } else {
          data = content;
        }
      } catch {
        data = content;
      }

      return {
        success: true,
        data,
        tokensUsed: response.usage?.total_tokens,
        model: response.model,
      };
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message,
      };
    }
  }

  async extractStructured<T>(
    content: string,
    schema: Record<string, unknown>
  ): Promise<AIAnalysisResult & { data?: T }> {
    return this.analyze({
      type: 'extract',
      content,
      schema,
    }) as Promise<AIAnalysisResult & { data?: T }>;
  }

  async summarize(content: string, maxLength?: number): Promise<AIAnalysisResult> {
    return this.analyze({
      type: 'summarize',
      content,
      prompt: maxLength?.toString(),
    });
  }

  async findElements(html: string, elementType: string): Promise<AIAnalysisResult> {
    const prompt = Prompts.findElements(html, elementType);
    
    return this.analyze({
      type: 'custom',
      content: html,
      prompt,
    });
  }

  async generateSelector(elementDescription: string, html: string): Promise<string | null> {
    const prompt = Prompts.generateSelector(elementDescription, html);
    
    const result = await this.analyze({
      type: 'custom',
      content: html,
      prompt,
    });

    if (result.success && typeof result.data === 'string') {
      return result.data.trim();
    }

    return null;
  }

  async classifyPage(title: string, url: string, content: string): Promise<AIAnalysisResult> {
    const prompt = Prompts.classifyPage(title, url, content);
    
    return this.analyze({
      type: 'custom',
      content,
      prompt,
    });
  }

  async suggestNextAction(
    pageContext: {
      title: string;
      url: string;
      availableElements: ElementInfo[];
    },
    goal: string
  ): Promise<AIAnalysisResult> {
    const prompt = `
You are a web automation assistant. Given the current page context and goal, suggest the next action.

Page Title: ${pageContext.title}
URL: ${pageContext.url}
Goal: ${goal}

Available Elements:
${JSON.stringify(pageContext.availableElements, null, 2)}

Instructions:
1. Analyze the page context and goal
2. Identify the most logical next action
3. Suggest a specific element to interact with
4. Recommend the action type (click, type, select, etc.)
5. Provide a confidence score (0-1)

Response format: JSON with fields:
{
  "action": "click|type|select|scroll|wait",
  "selector": "CSS selector",
  "reasoning": "Why this action",
  "confidence": 0.95,
  "textToType": "if action is type"
}
`;

    return this.analyze({
      type: 'custom',
      content: JSON.stringify(pageContext),
      prompt,
    });
  }

  async validateSelector(selector: string, html: string): Promise<boolean> {
    const prompt = `
Validate if the CSS selector "${selector}" would match any elements in this HTML.
Respond with ONLY "true" or "false".

HTML:
${html}
`;

    const result = await this.analyze({
      type: 'custom',
      content: html,
      prompt,
    });

    if (result.success && typeof result.data === 'string') {
      return result.data.trim().toLowerCase() === 'true';
    }

    return false;
  }
}

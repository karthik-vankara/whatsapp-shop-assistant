import OpenAI from 'openai';
import config from '../../config';
import { IntentType, ParsedIntent } from '../../types';
import { IAIProvider } from './llm.provider';
import { logger } from '../../utils/logger';

export class OpenAIProvider implements IAIProvider {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: config.openai.apiKey,
    });
  }

  async analyze(message: string): Promise<ParsedIntent> {
    const prompt = this.buildPrompt(message);

    try {
      const response = await this.client.chat.completions.create({
        model: config.openai.model,
        messages: [
          {
            role: 'system',
            content: `You are a shop assistant for a Kirana store. Analyze customer messages in Telugu or English.

Analyze the message and respond in JSON format:
{
  "intent": "PRICE_QUERY|ORDER|UNKNOWN",
  "product": "normalized product name or null",
  "quantity": "number or null",
  "unit": "kg/liters/pieces/packs or null",
  "confidence": 0.0-1.0
}

Product names should be normalized to common names: rice, sugar, oil, salt, dal, tea, coffee, biscuit, soap, shampoo, toothpaste, flour, milk, butter, cheese, eggs, chicken, fish, vegetables, fruits.

For quantity detection:
- "pampu" = 2 (Telugu word for 2, use only if no explicit number mentioned)
- "padathi" = 4 (Telugu word for 4)
- "panch" = 5
- "vishnu" = 5 (Telugu)
- If explicit number given (like "2kg"), use that number only
- DO NOT combine explicit numbers with Telugu words - use whichever is present

Respond only with JSON, no additional text.`,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 200,
      });

      const content = response.choices[0]?.message?.content || '';
      return this.parseResponse(content);
    } catch (error) {
      logger.error('OpenAI analysis failed', { error, message });
      return {
        intent: IntentType.UNKNOWN,
        product: null,
        quantity: null,
        unit: null,
        confidence: 0,
      };
    }
  }

  private buildPrompt(message: string): string {
    return `CUSTOMER MESSAGE: ${message}`;
  }

  private parseResponse(content: string): ParsedIntent {
    try {
      const cleanedContent = content.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanedContent);

      const intentMap: Record<string, IntentType> = {
        PRICE_QUERY: IntentType.PRICE_QUERY,
        ORDER: IntentType.ORDER,
        UNKNOWN: IntentType.UNKNOWN,
      };

      return {
        intent: intentMap[parsed.intent] || IntentType.UNKNOWN,
        product: parsed.product || null,
        quantity: parsed.quantity ?? null,
        unit: parsed.unit || null,
        confidence: parsed.confidence || 0.5,
      };
    } catch (error) {
      logger.error('Failed to parse AI response', { error, content });
      return {
        intent: IntentType.UNKNOWN,
        product: null,
        quantity: null,
        unit: null,
        confidence: 0,
      };
    }
  }
}

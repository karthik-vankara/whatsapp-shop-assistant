import { IAIProvider } from '../../integrations/llm/llm.provider';
import { ParsedIntent, IntentType } from '../../types';
import { logger } from '../../utils/logger';

export class IntentDetectorService {
  private aiProvider: IAIProvider;

  constructor(aiProvider: IAIProvider) {
    this.aiProvider = aiProvider;
  }

  async detect(message: string): Promise<ParsedIntent> {
    if (!message.trim()) {
      return {
        intent: IntentType.UNKNOWN,
        product: null,
        quantity: null,
        unit: null,
        confidence: 0,
      };
    }

    const result = await this.aiProvider.analyze(message);
    
    logger.debug('Intent detection result', { 
      message, 
      intent: result.intent,
      product: result.product,
      confidence: result.confidence 
    });

    return result;
  }
}

import { ParsedIntent } from '../../types';

export interface IAIProvider {
  analyze(message: string): Promise<ParsedIntent>;
}

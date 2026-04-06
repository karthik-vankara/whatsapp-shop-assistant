import { IntentType, ResponseContext } from '../../types';

export class ResponseGeneratorService {
  generate(context: ResponseContext): string {
    const { intent, product, quantity, productNotFound, outOfStock } = context;

    if (intent === IntentType.UNKNOWN) {
      return this.generateUnknownResponse(context);
    }

    if (productNotFound) {
      return this.generateProductNotFoundResponse(context);
    }

    if (outOfStock) {
      return this.generateOutOfStockResponse(context);
    }

    if (intent === IntentType.ORDER) {
      return this.generateOrderResponse(context);
    }

    return this.generatePriceQueryResponse(context);
  }

  private generatePriceQueryResponse(context: ResponseContext): string {
    const { product, quantity } = context;
    if (!product) return 'Ee product enti?';

    const qty = quantity || 1;
    const price = product.price * qty;
    const unitDisplay = qty > 1 ? `${qty} ${product.unit}` : product.unit;

    return `${this.capitalize(product.name)} (${unitDisplay}) - ₹${price}. EMI ledu! Ready to order?`;
  }

  private generateOrderResponse(context: ResponseContext): string {
    const { product, quantity } = context;
    if (!product) return 'Ee product enti?';

    const qty = quantity || 1;
    const totalPrice = product.price * qty;

    return `Confirm: ${qty}${product.unit} ${this.capitalize(product.name)} - ₹${totalPrice}. Order confirm aypoindi?`;
  }

  private generateProductNotFoundResponse(context: ResponseContext): string {
    const { product } = context;
    return `Sorry, "${product}" leka undadu. Kabatti alternative chepite?`;
  }

  private generateOutOfStockResponse(context: ResponseContext): string {
    const { product } = context;
    return `${this.capitalize(product?.name || '')} kastam undadu. Tarvatha ravachu!`;
  }

  private generateUnknownResponse(context: ResponseContext): string {
    return 'Mari cheppu? Price query kana order uka?';
  }

  private capitalize(str: string): string {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}

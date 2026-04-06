import { 
  MessageResponse, 
  IntentType, 
  ParsedIntent, 
  Product,
  ResponseContext 
} from '../../types';
import { IntentDetectorService } from './intent.detector';
import { ProductLookupService } from './product.lookup';
import { OrderHandlerService } from './order.handler';
import { ResponseGeneratorService } from './response.generator';
import { logger } from '../../utils/logger';

export class MessageProcessor {
  private intentDetector: IntentDetectorService;
  private productLookup: ProductLookupService;
  private orderHandler: OrderHandlerService;
  private responseGenerator: ResponseGeneratorService;

  constructor(
    intentDetector: IntentDetectorService,
    productLookup: ProductLookupService,
    orderHandler: OrderHandlerService,
    responseGenerator: ResponseGeneratorService
  ) {
    this.intentDetector = intentDetector;
    this.productLookup = productLookup;
    this.orderHandler = orderHandler;
    this.responseGenerator = responseGenerator;
  }

  async process(customerId: string, message: string): Promise<MessageResponse> {
    const timestamp = new Date().toISOString();

    logger.info('Processing message', { customerId, message });

    const parsedIntent: ParsedIntent = await this.intentDetector.detect(message);

    let product: Product | null = null;
    let orderId: string | null = null;
    let productNotFound = false;
    let outOfStock = false;

    if (parsedIntent.product) {
      product = this.productLookup.findProduct(parsedIntent.product);
      
      if (!product) {
        productNotFound = true;
        logger.info('Product not found', { product: parsedIntent.product });
      } else if (!product.inStock) {
        outOfStock = true;
        logger.info('Product out of stock', { product: product.name });
      }

      if (product && product.inStock && parsedIntent.intent === IntentType.ORDER) {
        const quantity = parsedIntent.quantity || 1;
        const order = this.orderHandler.createOrder({
          customerId,
          product,
          quantity,
          unit: parsedIntent.unit || product.unit,
        });
        orderId = order.id;
      }
    }

    const responseContext: ResponseContext = {
      intent: parsedIntent.intent,
      product,
      quantity: parsedIntent.quantity,
      unit: parsedIntent.unit,
      productNotFound,
      outOfStock,
    };

    const response = this.responseGenerator.generate(responseContext);

    logger.info('Message processed', { 
      customerId, 
      intent: parsedIntent.intent,
      orderId 
    });

    return {
      response,
      intent: parsedIntent.intent,
      entities: {
        product: parsedIntent.product,
        quantity: parsedIntent.quantity,
      },
      orderId,
      timestamp,
    };
  }
}

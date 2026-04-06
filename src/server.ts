import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import config from './config';
import { MessageController } from './controllers/message.controller';
import { MessageProcessor } from './domain/services/message.processor';
import { IntentDetectorService } from './domain/services/intent.detector';
import { ProductLookupService } from './domain/services/product.lookup';
import { OrderHandlerService } from './domain/services/order.handler';
import { ResponseGeneratorService } from './domain/services/response.generator';
import { OpenAIProvider } from './integrations/llm/openai.provider';
import { InMemoryOrderRepository } from './infrastructure/storage/order.repository';
import { LocalProductRepository } from './infrastructure/storage/product.repository';
import { logger } from './utils/logger';

function createApp(): Application {
  const app = express();

  app.use(cors());
  app.use(express.json());

  const orderRepository = new InMemoryOrderRepository();
  const orderHandler = new OrderHandlerService(orderRepository);

  const productRepo = new LocalProductRepository();
  const productLookup = new ProductLookupService(productRepo);

  const openAIProvider = new OpenAIProvider();
  const intentDetector = new IntentDetectorService(openAIProvider);
  const responseGenerator = new ResponseGeneratorService();

  const messageProcessor = new MessageProcessor(
    intentDetector,
    productLookup,
    orderHandler,
    responseGenerator
  );

  const messageController = new MessageController(messageProcessor, orderHandler);

  app.post('/message', (req: Request, res: Response) => 
    messageController.handleMessage(req, res)
  );

  app.get('/orders', (req: Request, res: Response) => 
    messageController.getOrders(req, res)
  );

  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  return app;
}

function startServer(): void {
  try {
    const app = createApp();
    
    app.listen(config.app.port, () => {
      logger.info(`Server running on port ${config.app.port}`);
    });
  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
}

startServer();

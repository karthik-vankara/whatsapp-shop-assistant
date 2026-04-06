import { Request, Response } from 'express';
import { MessageProcessor } from '../domain/services/message.processor';
import { OrderHandlerService } from '../domain/services/order.handler';
import { MessageRequest, MessageResponse, OrdersResponse } from '../types';
import { logger } from '../utils/logger';

export class MessageController {
  private messageProcessor: MessageProcessor;
  private orderHandler: OrderHandlerService;

  constructor(messageProcessor: MessageProcessor, orderHandler: OrderHandlerService) {
    this.messageProcessor = messageProcessor;
    this.orderHandler = orderHandler;
  }

  async handleMessage(req: Request, res: Response): Promise<void> {
    try {
      const { customerId, message, timestamp } = req.body as MessageRequest;

      if (!customerId || !message) {
        res.status(400).json({
          error: 'customerId and message are required',
        });
        return;
      }

      logger.info('Received message', { customerId, message });

      const response: MessageResponse = await this.messageProcessor.process(
        customerId,
        message
      );

      res.json(response);
    } catch (error) {
      logger.error('Error processing message', { error });
      res.status(500).json({
        error: 'Internal server error',
      });
    }
  }

  getOrders(_req: Request, res: Response): void {
    try {
      const orders: OrdersResponse = {
        orders: this.orderHandler.getOrders(),
      };
      res.json(orders);
    } catch (error) {
      logger.error('Error fetching orders', { error });
      res.status(500).json({
        error: 'Internal server error',
      });
    }
  }
}

import { Order, OrderStatus } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../../utils/logger';

export interface IOrderRepository {
  create(order: Omit<Order, 'id'>): Order;
  findByCustomer(customerId: string): Order[];
  getAll(): Order[];
  findById(id: string): Order | undefined;
}

export class InMemoryOrderRepository implements IOrderRepository {
  private orders: Map<string, Order> = new Map();

  create(orderData: Omit<Order, 'id'>): Order {
    const order: Order = {
      ...orderData,
      id: `ord_${uuidv4().substring(0, 8)}`,
    };
    this.orders.set(order.id, order);
    logger.info('Order created', { orderId: order.id, customerId: order.customerId });
    return order;
  }

  findByCustomer(customerId: string): Order[] {
    return Array.from(this.orders.values()).filter(o => o.customerId === customerId);
  }

  getAll(): Order[] {
    return Array.from(this.orders.values());
  }

  findById(id: string): Order | undefined {
    return this.orders.get(id);
  }
}

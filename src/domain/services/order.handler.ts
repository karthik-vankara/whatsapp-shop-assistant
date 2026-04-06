import { Order, Product } from '../../types';
import { IOrderRepository } from '../../infrastructure/storage/order.repository';
import { logger } from '../../utils/logger';

export interface CreateOrderInput {
  customerId: string;
  product: Product;
  quantity: number;
  unit: string;
}

export class OrderHandlerService {
  private orderRepository: IOrderRepository;

  constructor(orderRepository: IOrderRepository) {
    this.orderRepository = orderRepository;
  }

  createOrder(input: CreateOrderInput): Order {
    const { customerId, product, quantity, unit } = input;

    const totalPrice = product.price * quantity;

    const order = this.orderRepository.create({
      customerId,
      product: product.name,
      quantity,
      unit,
      totalPrice,
      status: 'pending',
      createdAt: new Date(),
    });

    logger.info('Order created successfully', {
      orderId: order.id,
      product: product.name,
      quantity,
      totalPrice
    });

    return order;
  }

  getOrders(): Order[] {
    return this.orderRepository.getAll();
  }

  getCustomerOrders(customerId: string): Order[] {
    return this.orderRepository.findByCustomer(customerId);
  }
}

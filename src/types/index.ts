export enum IntentType {
  PRICE_QUERY = 'PRICE_QUERY',
  ORDER = 'ORDER',
  UNKNOWN = 'UNKNOWN',
}

export interface ParsedIntent {
  intent: IntentType;
  product: string | null;
  quantity: number | null;
  unit: string | null;
  confidence: number;
}

export interface Product {
  name: string;
  price: number;
  unit: string;
  inStock: boolean;
  aliases: string[];
}

export type OrderStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Order {
  id: string;
  customerId: string;
  product: string;
  quantity: number;
  unit: string;
  totalPrice: number;
  status: OrderStatus;
  createdAt: Date;
}

export interface Message {
  customerId: string;
  message: string;
  timestamp: Date;
}

export interface MessageRequest {
  customerId: string;
  message: string;
  timestamp: string;
}

export interface MessageResponse {
  response: string;
  intent: IntentType;
  entities: {
    product: string | null;
    quantity: number | null;
  };
  orderId: string | null;
  timestamp: string;
}

export interface OrdersResponse {
  orders: Order[];
}

export interface ResponseContext {
  intent: IntentType;
  product: Product | null;
  quantity: number | null;
  unit: string | null;
  productNotFound: boolean;
  outOfStock: boolean;
}

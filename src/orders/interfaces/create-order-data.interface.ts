import { OrderSide, OrderStatus, OrderType } from '@prisma/client';

export interface CreateOrderData {
  userId: number;
  instrumentId: number;
  side: OrderSide;
  type: OrderType;
  size: number;
  price: number;
  status: OrderStatus;
}

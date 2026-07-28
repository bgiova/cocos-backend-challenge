import { Injectable } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PortfolioRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findFilledOrders(userId: number) {
    return this.prisma.order.findMany({
      where: {
        userId,
        status: OrderStatus.FILLED,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }
}

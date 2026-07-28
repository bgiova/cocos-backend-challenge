import { Injectable } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PrismaService } from '@/common/prisma/prisma.service';
import { InstrumentWithLatestMarketData } from './interfaces/instrument-with-latest-market-data.interface';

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

  async findInstrumentsWithLatestMarketData(
    instrumentIds: number[],
  ): Promise<InstrumentWithLatestMarketData[]> {
    const instruments = await this.prisma.instrument.findMany({
      where: {
        id: {
          in: instrumentIds,
        },
      },
      include: {
        marketData: {
          orderBy: {
            date: 'desc',
          },
          take: 1,
        },
      },
    });

    return instruments.map((instrument) => ({
      id: instrument.id,
      ticker: instrument.ticker,
      name: instrument.name,
      latestMarketData: instrument.marketData[0] ?? null,
    }));
  }
}

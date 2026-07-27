import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';

@Injectable()
export class OrdersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findInstrumentById(id: number) {
    return this.prisma.instrument.findUnique({
      where: { id },
    });
  }

  async findUserById(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async findLatestMarketData(instrumentId: number) {
    return this.prisma.marketData.findFirst({
      where: {
        instrumentId,
      },
      orderBy: {
        date: 'desc',
      },
    });
  }
}

import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@/common/prisma/prisma.service';
import { SearchInstrumentsDto } from './dto/search-instruments.dto';
import { SearchInstrumentsResult } from './types/search-instruments-result.type';

@Injectable()
export class InstrumentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async search(dto: SearchInstrumentsDto): Promise<SearchInstrumentsResult> {
    const { search, page, limit } = dto;

    const where: Prisma.InstrumentWhereInput = search
      ? {
          OR: [
            {
              ticker: {
                contains: search,
                mode: 'insensitive',
              },
            },
            {
              name: {
                contains: search,
                mode: 'insensitive',
              },
            },
          ],
        }
      : {};

    const [items, total] = await this.prisma.$transaction([
      this.prisma.instrument.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          ticker: 'asc',
        },
      }),
      this.prisma.instrument.count({
        where,
      }),
    ]);

    return {
      items,
      total,
    };
  }
}

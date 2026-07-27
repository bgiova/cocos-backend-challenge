import { Injectable } from '@nestjs/common';
import { InstrumentsRepository } from './instruments.repository';
import { SearchInstrumentsDto } from './dto/search-instruments.dto';
import { InstrumentResponseDto } from './dto/instrument-response.dto';
import { PaginatedResponseDto } from '@/common/dto/paginated-response.dto';

@Injectable()
export class InstrumentsService {
  constructor(private readonly instrumentsRepository: InstrumentsRepository) {}

  async search(
    dto: SearchInstrumentsDto,
  ): Promise<PaginatedResponseDto<InstrumentResponseDto>> {
    const { items, total } = await this.instrumentsRepository.search(dto);

    return {
      data: items.map((instrument) => ({
        id: instrument.id,
        ticker: instrument.ticker,
        name: instrument.name,
        type: instrument.type,
      })),
      meta: {
        page: dto.page,
        limit: dto.limit,
        total,
        totalPages: Math.ceil(total / dto.limit),
        hasNextPage: dto.page < Math.ceil(total / dto.limit),
        hasPreviousPage: dto.page > 1,
      },
    };
  }
}

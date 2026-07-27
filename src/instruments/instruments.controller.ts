import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PaginatedResponseDto } from '@/common/dto/paginated-response.dto';
import { InstrumentResponseDto } from './dto/instrument-response.dto';
import { SearchInstrumentsDto } from './dto/search-instruments.dto';
import { InstrumentsService } from './instruments.service';

@ApiTags('Instruments')
@Controller('instruments')
export class InstrumentsController {
  constructor(private readonly instrumentsService: InstrumentsService) {}

  @Get()
  @ApiOperation({
    summary: 'Search instruments',
  })
  async search(
    @Query() dto: SearchInstrumentsDto,
  ): Promise<PaginatedResponseDto<InstrumentResponseDto>> {
    return this.instrumentsService.search(dto);
  }
}

import { ApiProperty } from '@nestjs/swagger';
import { InstrumentType } from '@prisma/client';

export class InstrumentResponseDto {
  @ApiProperty({
    example: 15,
    description: 'Instrument identifier',
  })
  id: number;

  @ApiProperty({
    example: 'GGAL',
  })
  ticker: string;

  @ApiProperty({
    example: 'Grupo Financiero Galicia',
  })
  name: string;

  @ApiProperty({
    enum: InstrumentType,
    example: InstrumentType.STOCK,
  })
  type: InstrumentType;
}

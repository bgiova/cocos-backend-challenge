import { ApiProperty } from '@nestjs/swagger';

export class PositionResponseDto {
  @ApiProperty()
  ticker: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty()
  currentPrice: number;

  @ApiProperty()
  marketValue: number;

  @ApiProperty({
    description: 'Daily performance percentage',
    example: 2.45,
  })
  performance: number;
}

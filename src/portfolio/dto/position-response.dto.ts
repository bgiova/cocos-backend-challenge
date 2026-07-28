import { ApiProperty } from '@nestjs/swagger';

export class PositionResponseDto {
  @ApiProperty()
  ticker: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty({
    example: 925.85,
  })
  currentPrice: number;

  @ApiProperty({
    example: 643.5,
    description: 'Weighted average acquisition price.',
  })
  averageCost: number;

  @ApiProperty({
    example: 37034,
  })
  marketValue: number;

  @ApiProperty({
    description: 'Total return percentage.',
    example: 43.94,
  })
  performance: number;

  @ApiProperty({
    description: 'Daily performance percentage.',
    example: 2.31,
  })
  dailyPerformance: number;
}

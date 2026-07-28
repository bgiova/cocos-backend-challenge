import { ApiProperty } from '@nestjs/swagger';
import { PositionResponseDto } from './position-response.dto';

export class PortfolioResponseDto {
  @ApiProperty()
  availableCash: number;

  @ApiProperty()
  investedValue: number;

  @ApiProperty()
  totalValue: number;

  @ApiProperty({
    type: PositionResponseDto,
    isArray: true,
  })
  positions: PositionResponseDto[];
}

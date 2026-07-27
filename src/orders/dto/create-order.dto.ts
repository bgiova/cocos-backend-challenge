import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderSide, OrderType } from '@prisma/client';
import { IsEnum, IsInt, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateOrderDto {
  @ApiProperty({
    description: 'User identifier',
    example: 1,
  })
  @IsInt()
  @Min(1)
  userId: number;

  @ApiProperty({
    description: 'Instrument identifier',
    example: 15,
  })
  @IsInt()
  @Min(1)
  instrumentId: number;

  @ApiProperty({
    description: 'Order side',
    enum: OrderSide,
    example: OrderSide.BUY,
  })
  @IsEnum(OrderSide)
  side: OrderSide;

  @ApiProperty({
    description: 'Order type',
    enum: OrderType,
    example: OrderType.MARKET,
  })
  @IsEnum(OrderType)
  type: OrderType;

  @ApiPropertyOptional({
    description: 'Number of shares to trade',
    example: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  size?: number;

  @ApiPropertyOptional({
    description:
      'Total investment amount in ARS. Used to calculate the maximum whole number of shares.',
    example: 100000,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  amount?: number;

  @ApiPropertyOptional({
    description: 'Limit price. Required only for LIMIT orders.',
    example: 5420.5,
  })
  @IsOptional()
  @IsNumber()
  @Min(0.01)
  price?: number;
}

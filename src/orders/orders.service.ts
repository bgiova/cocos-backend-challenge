import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderType, Prisma } from '@prisma/client';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersRepository } from './orders.repository';

@Injectable()
export class OrdersService {
  constructor(private readonly ordersRepository: OrdersRepository) {}

  async create(createOrderDto: CreateOrderDto) {
    this.validateRequest(createOrderDto);

    const instrument = await this.getInstrumentOrThrow(
      createOrderDto.instrumentId,
    );

    const user = await this.getUserOrThrow(createOrderDto.userId);

    const marketPrice = await this.getMarketPriceOrThrow(instrument.id);

    const executionPrice = this.resolveExecutionPrice(
      createOrderDto,
      marketPrice,
    );

    const size = this.resolveOrderSize(createOrderDto, executionPrice);

    return createOrderDto;
  }

  private validateRequest(dto: CreateOrderDto): void {
    this.validateSizeOrAmount(dto);
    this.validateOrderType(dto);
  }

  private validateSizeOrAmount(dto: CreateOrderDto): void {
    const hasSize = dto.size !== undefined;
    const hasAmount = dto.amount !== undefined;

    if (hasSize === hasAmount) {
      throw new BadRequestException(
        'Exactly one of "size" or "amount" must be provided.',
      );
    }
  }

  private validateOrderType(dto: CreateOrderDto): void {
    if (dto.type === OrderType.LIMIT && dto.price === undefined) {
      throw new BadRequestException('Price is required for LIMIT orders.');
    }

    if (dto.type === OrderType.MARKET && dto.price !== undefined) {
      throw new BadRequestException(
        'Price must not be provided for MARKET orders.',
      );
    }
  }

  private async getInstrumentOrThrow(id: number) {
    const instrument = await this.ordersRepository.findInstrumentById(id);

    if (!instrument) {
      throw new NotFoundException(`Instrument with id ${id} not found`);
    }

    return instrument;
  }

  private async getUserOrThrow(id: number) {
    const user = await this.ordersRepository.findUserById(id);

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    return user;
  }

  private async getMarketPriceOrThrow(
    instrumentId: number,
  ): Promise<Prisma.Decimal> {
    const marketData =
      await this.ordersRepository.findLatestMarketData(instrumentId);

    if (!marketData) {
      throw new NotFoundException(
        `No market data found for instrument ${instrumentId}`,
      );
    }

    return marketData.close;
  }

  private resolveExecutionPrice(
    dto: CreateOrderDto,
    marketPrice: Prisma.Decimal,
  ): number {
    if (dto.type === OrderType.MARKET) {
      return marketPrice.toNumber();
    }

    return dto.price!;
  }

  private resolveOrderSize(
    dto: CreateOrderDto,
    executionPrice: number,
  ): number {
    if (dto.size !== undefined) {
      return dto.size;
    }

    return Math.floor(dto.amount! / executionPrice);
  }
}

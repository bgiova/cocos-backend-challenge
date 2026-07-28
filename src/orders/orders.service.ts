import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderSide, OrderStatus, OrderType } from '@prisma/client';
import { PortfolioService } from '@/portfolio/portfolio.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { CreateOrderData } from './interfaces/create-order-data.interface';
import { OrdersRepository } from './orders.repository';

@Injectable()
export class OrdersService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly portfolioService: PortfolioService,
  ) {}

  async create(userId: number, createOrderDto: CreateOrderDto) {
    this.validateRequest(createOrderDto);

    await this.getUserOrThrow(userId);
    await this.getInstrumentOrThrow(createOrderDto.instrumentId);

    const executionPrice =
      createOrderDto.type === OrderType.MARKET
        ? await this.getMarketPriceOrThrow(createOrderDto.instrumentId)
        : this.resolveExecutionPrice(createOrderDto);

    const size = this.resolveOrderSize(createOrderDto, executionPrice);

    const status = await this.determineOrderStatus(
      userId,
      createOrderDto,
      size,
      executionPrice,
    );

    const order = this.buildOrderToCreate(
      userId,
      createOrderDto,
      size,
      executionPrice,
      status,
    );

    return this.ordersRepository.create(order);
  }

  private validateRequest(dto: CreateOrderDto): void {
    this.validateSizeOrAmount(dto);
    this.validateOrderType(dto);
    this.validateOrderSide(dto);
  }

  private validateSizeOrAmount(dto: CreateOrderDto): void {
    const hasSize = dto.size !== undefined;
    const hasAmount = dto.amount !== undefined;

    if (hasSize === hasAmount) {
      throw new BadRequestException(
        'Exactly one of size or amount must be provided.',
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

  private validateOrderSide(dto: CreateOrderDto): void {
    if (dto.side !== OrderSide.BUY && dto.side !== OrderSide.SELL) {
      throw new BadRequestException('Only BUY and SELL orders are supported.');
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

  private async getMarketPriceOrThrow(instrumentId: number): Promise<number> {
    const marketData =
      await this.ordersRepository.findLatestMarketData(instrumentId);

    if (!marketData) {
      throw new NotFoundException(
        `No market data found for instrument ${instrumentId}`,
      );
    }

    return marketData.close.toNumber();
  }

  private resolveExecutionPrice(
    dto: CreateOrderDto,
    marketPrice?: number,
  ): number {
    if (dto.type === OrderType.MARKET) {
      return marketPrice!;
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

  private async determineOrderStatus(
    userId: number,
    dto: CreateOrderDto,
    size: number,
    executionPrice: number,
  ): Promise<OrderStatus> {
    if (dto.type === OrderType.LIMIT) {
      return OrderStatus.NEW;
    }

    const orderAmount = this.getOrderAmount(size, executionPrice);

    switch (dto.side) {
      case OrderSide.BUY: {
        const hasEnoughCash = await this.portfolioService.hasEnoughCash(
          userId,
          orderAmount,
        );

        return hasEnoughCash ? OrderStatus.FILLED : OrderStatus.REJECTED;
      }

      case OrderSide.SELL: {
        const hasEnoughShares = await this.portfolioService.hasEnoughShares(
          userId,
          dto.instrumentId,
          size,
        );

        return hasEnoughShares ? OrderStatus.FILLED : OrderStatus.REJECTED;
      }

      default:
        throw new BadRequestException(`Unsupported order side: ${dto.side}`);
    }
  }

  private getOrderAmount(size: number, price: number): number {
    return size * price;
  }

  private buildOrderToCreate(
    userId: number,
    dto: CreateOrderDto,
    size: number,
    executionPrice: number,
    status: OrderStatus,
  ): CreateOrderData {
    return {
      userId: userId,
      instrumentId: dto.instrumentId,
      side: dto.side,
      type: dto.type,
      size,
      price: executionPrice,
      status,
    };
  }
}

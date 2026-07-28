import { Injectable } from '@nestjs/common';
import { OrderSide } from '@prisma/client';
import { PortfolioRepository } from './portfolio.repository';
import { PortfolioState } from './interfaces/portfolio-state.interface';
import { PositionState } from './interfaces/position-state.interface';

@Injectable()
export class PortfolioService {
  constructor(private readonly portfolioRepository: PortfolioRepository) {}

  async getPortfolioState(userId: number): Promise<PortfolioState> {
    const orders = await this.portfolioRepository.findFilledOrders(userId);

    const portfolio: PortfolioState = {
      cash: 0,
      positions: new Map(),
    };

    for (const order of orders) {
      switch (order.side) {
        case OrderSide.CASH_IN:
          portfolio.cash += this.getOrderAmount(
            order.size,
            order.price.toNumber(),
          );
          break;

        case OrderSide.CASH_OUT:
          portfolio.cash -= this.getOrderAmount(
            order.size,
            order.price.toNumber(),
          );
          break;

        case OrderSide.BUY: {
          const position = this.ensurePosition(portfolio, order.instrumentId);

          position.quantity += order.size;
          portfolio.cash -= this.getOrderAmount(
            order.size,
            order.price.toNumber(),
          );

          break;
        }

        case OrderSide.SELL: {
          const position = this.ensurePosition(portfolio, order.instrumentId);

          position.quantity -= order.size;
          portfolio.cash += this.getOrderAmount(
            order.size,
            order.price.toNumber(),
          );

          break;
        }
      }
    }

    return portfolio;
  }

  private ensurePosition(
    portfolio: PortfolioState,
    instrumentId: number,
  ): PositionState {
    let position = portfolio.positions.get(instrumentId);

    if (!position) {
      position = {
        instrumentId,
        quantity: 0,
      };

      portfolio.positions.set(instrumentId, position);
    }

    return position;
  }

  async hasEnoughCash(
    userId: number,
    requiredAmount: number,
  ): Promise<boolean> {
    const portfolio = await this.getPortfolioState(userId);

    return portfolio.cash >= requiredAmount;
  }

  async hasEnoughShares(
    userId: number,
    instrumentId: number,
    requiredShares: number,
  ): Promise<boolean> {
    const portfolio = await this.getPortfolioState(userId);

    return (
      (portfolio.positions.get(instrumentId)?.quantity ?? 0) >= requiredShares
    );
  }

  private getOrderAmount(size: number, price: number): number {
    return size * price;
  }
}

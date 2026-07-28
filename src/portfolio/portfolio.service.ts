import { Injectable } from '@nestjs/common';
import { OrderSide } from '@prisma/client';

import { PortfolioRepository } from './portfolio.repository';

import { PortfolioResponseDto } from './dto/portfolio-response.dto';
import { PositionResponseDto } from './dto/position-response.dto';

import { InstrumentWithLatestMarketData } from './interfaces/instrument-with-latest-market-data.interface';
import { PortfolioState } from './interfaces/portfolio-state.interface';
import { PositionState } from './interfaces/position-state.interface';

@Injectable()
export class PortfolioService {
  constructor(private readonly portfolioRepository: PortfolioRepository) {}

  async getPortfolio(userId: number): Promise<PortfolioResponseDto> {
    const portfolioState = await this.getPortfolioState(userId);

    const instruments = await this.getPortfolioInstruments(portfolioState);

    return this.buildPortfolioResponse(portfolioState, instruments);
  }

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

  private async getPortfolioInstruments(
    portfolioState: PortfolioState,
  ): Promise<InstrumentWithLatestMarketData[]> {
    const instrumentIds = Array.from(portfolioState.positions.keys());

    if (instrumentIds.length === 0) {
      return [];
    }

    return this.portfolioRepository.findInstrumentsWithLatestMarketData(
      instrumentIds,
    );
  }

  private buildPortfolioResponse(
    portfolioState: PortfolioState,
    instruments: InstrumentWithLatestMarketData[],
  ): PortfolioResponseDto {
    const instrumentsMap = new Map<number, InstrumentWithLatestMarketData>(
      instruments.map((instrument) => [instrument.id, instrument]),
    );

    const positions: PositionResponseDto[] = [];

    let investedValue = 0;

    for (const [instrumentId, position] of portfolioState.positions) {
      const instrument = instrumentsMap.get(instrumentId);

      if (!instrument) {
        continue;
      }

      const latestMarketData = instrument.latestMarketData;

      if (!latestMarketData) {
        continue;
      }

      const currentPrice = latestMarketData.close.toNumber();

      const marketValue = this.calculateMarketValue(
        position.quantity,
        currentPrice,
      );

      investedValue += marketValue;

      positions.push({
        ticker: instrument.ticker,
        name: instrument.name,
        quantity: position.quantity,
        currentPrice,
        marketValue,
        performance: this.calculatePerformance(
          currentPrice,
          latestMarketData.previousClose.toNumber(),
        ),
      });
    }

    return {
      availableCash: portfolioState.cash,
      investedValue,
      totalValue: portfolioState.cash + investedValue,
      positions,
    };
  }

  private ensurePosition(
    portfolio: PortfolioState,
    instrumentId: number,
  ): PositionState {
    let position = portfolio.positions.get(instrumentId);

    if (!position) {
      position = {
        quantity: 0,
      };

      portfolio.positions.set(instrumentId, position);
    }

    return position;
  }

  private calculateMarketValue(quantity: number, currentPrice: number): number {
    return quantity * currentPrice;
  }

  private calculatePerformance(
    currentPrice: number,
    previousClose: number,
  ): number {
    if (previousClose === 0) {
      return 0;
    }

    return ((currentPrice - previousClose) / previousClose) * 100;
  }

  private getOrderAmount(size: number, price: number): number {
    return size * price;
  }
}

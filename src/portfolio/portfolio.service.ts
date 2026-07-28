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

          position.investedAmount += this.getOrderAmount(
            order.size,
            order.price.toNumber(),
          );

          position.quantity += order.size;

          portfolio.cash -= this.getOrderAmount(
            order.size,
            order.price.toNumber(),
          );

          break;
        }

        case OrderSide.SELL: {
          const position = this.ensurePosition(portfolio, order.instrumentId);

          if (position.quantity > 0) {
            const averageCost = position.investedAmount / position.quantity;

            position.investedAmount -= averageCost * order.size;
          }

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
      if (position.quantity <= 0) {
        continue;
      }

      const instrument = instrumentsMap.get(instrumentId);

      if (!instrument) {
        continue;
      }

      const latestMarketData = instrument.latestMarketData;

      if (!latestMarketData) {
        continue;
      }

      const currentPrice = latestMarketData.close.toNumber();

      const marketValue = position.quantity * currentPrice;

      investedValue += marketValue;

      const averageCost = position.investedAmount / position.quantity;

      positions.push({
        ticker: instrument.ticker,
        name: instrument.name,
        quantity: position.quantity,
        currentPrice: this.round(currentPrice),
        averageCost: this.round(averageCost),
        marketValue: this.round(marketValue),
        performance: this.round(
          this.calculateTotalPerformance(marketValue, position.investedAmount),
        ),
        dailyPerformance: this.round(
          this.calculateDailyPerformance(
            currentPrice,
            latestMarketData.previousClose.toNumber(),
          ),
        ),
      });
    }

    const availableCash = this.round(portfolioState.cash);
    const investedValueRounded = this.round(investedValue);
    const totalValue = this.round(portfolioState.cash + investedValue);

    return {
      availableCash,
      investedValue: investedValueRounded,
      totalValue,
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
        investedAmount: 0,
      };

      portfolio.positions.set(instrumentId, position);
    }

    return position;
  }

  private calculateTotalPerformance(
    marketValue: number,
    investedAmount: number,
  ): number {
    if (investedAmount === 0) {
      return 0;
    }

    return ((marketValue - investedAmount) / investedAmount) * 100;
  }

  private calculateDailyPerformance(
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

  private round(value: number, decimals = 2): number {
    return Number(value.toFixed(decimals));
  }
}

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from '../src/app.module';
import { PrismaService } from '@/common/prisma/prisma.service';

type OrderResponse = {
  id: number;
  createdAt: string;
  userId: number;
  instrumentId: number;
  size: number;
  type: string;
  side: string;
  status: string;
};

describe('Orders (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    prisma = app.get(PrismaService);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should create a MARKET BUY order', async () => {
    const user = await prisma.user.findFirstOrThrow();

    const instrument = await prisma.instrument.findFirstOrThrow({
      orderBy: {
        id: 'asc',
      },
    });

    const response = await request(app.getHttpServer())
      .post(`/users/${user.id}/orders`)
      .send({
        instrumentId: instrument.id,
        size: 10,
        type: 'MARKET',
        side: 'BUY',
      })
      .expect(201);

    const body = response.body as OrderResponse;

    expect(body).toEqual(
      expect.objectContaining({
        userId: user.id,
        instrumentId: instrument.id,
        size: 10,
        type: 'MARKET',
        side: 'BUY',
        status: 'FILLED',
      }),
    );

    expect(body.id).toBeDefined();
    expect(body.createdAt).toBeDefined();

    const savedOrder = await prisma.order.findUniqueOrThrow({
      where: {
        id: body.id,
      },
    });

    expect(savedOrder.userId).toBe(user.id);
    expect(savedOrder.instrumentId).toBe(instrument.id);
    expect(savedOrder.size).toBe(10);
    expect(savedOrder.type).toBe('MARKET');
    expect(savedOrder.side).toBe('BUY');
    expect(savedOrder.status).toBe('FILLED');
  });

  it('should reject a MARKET BUY when user has insufficient cash', async () => {
    const user = await prisma.user.findFirstOrThrow();
    const instrument = await prisma.instrument.findFirstOrThrow({
      orderBy: {
        id: 'asc',
      },
    });

    const response = await request(app.getHttpServer())
      .post(`/users/${user.id}/orders`)
      .send({
        instrumentId: instrument.id,
        size: 1_000_000,
        type: 'MARKET',
        side: 'BUY',
      })
      .expect(201);

    const body = response.body as OrderResponse;

    expect(body.status).toBe('REJECTED');

    const savedOrder = await prisma.order.findUniqueOrThrow({
      where: {
        id: body.id,
      },
    });

    expect(savedOrder.status).toBe('REJECTED');
    expect(savedOrder.userId).toBe(user.id);
    expect(savedOrder.instrumentId).toBe(instrument.id);
  });

  it('should update portfolio after a MARKET BUY', async () => {
    const user = await prisma.user.findFirstOrThrow();
    const instrument = await prisma.instrument.findFirstOrThrow();

    const beforeResponse = await request(app.getHttpServer())
      .get(`/users/${user.id}/portfolio`)
      .expect(200);

    const beforePortfolio = beforeResponse.body as {
      availableCash: number;
      investedValue: number;
      totalValue: number;
      positions: Array<{
        ticker: string;
        quantity: number;
      }>;
    };

    await request(app.getHttpServer())
      .post(`/users/${user.id}/orders`)
      .send({
        instrumentId: instrument.id,
        size: 5,
        type: 'MARKET',
        side: 'BUY',
      })
      .expect(201);

    const afterResponse = await request(app.getHttpServer())
      .get(`/users/${user.id}/portfolio`)
      .expect(200);

    const afterPortfolio = afterResponse.body as {
      availableCash: number;
      investedValue: number;
      totalValue: number;
      positions: Array<{
        ticker: string;
        quantity: number;
      }>;
    };

    expect(afterPortfolio.availableCash).toBeLessThan(
      beforePortfolio.availableCash,
    );

    expect(afterPortfolio.investedValue).toBeGreaterThanOrEqual(
      beforePortfolio.investedValue,
    );

    const position = afterPortfolio.positions.find(
      (p) => p.ticker === instrument.ticker,
    );

    expect(position).toBeDefined();
    expect(position!.quantity).toBeGreaterThan(0);
  });
});

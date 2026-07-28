import { Prisma } from '@prisma/client';

type InstrumentWithMarketData = Prisma.InstrumentGetPayload<{
  include: {
    marketData: true;
  };
}>;

export interface InstrumentWithLatestMarketData {
  id: number;
  ticker: string;
  name: string;
  latestMarketData: InstrumentWithMarketData['marketData'][number] | null;
}

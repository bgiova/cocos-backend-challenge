import { Instrument } from '@prisma/client';

export interface SearchInstrumentsResult {
  items: Instrument[];
  total: number;
}

import { PositionState } from './position-state.interface';

export interface PortfolioState {
  cash: number;
  positions: Map<number, PositionState>;
}

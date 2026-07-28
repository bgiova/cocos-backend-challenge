export interface PositionState {
  quantity: number;

  /**
   * Total historical cost of the shares that are still held.
   * This value is updated using weighted average cost.
   */
  investedAmount: number;
}

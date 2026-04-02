import {
  createPlatformState,
  executeManualOrder,
  liquidateAllPositions,
  resetDemoAccount,
  setSelectedSymbol,
  switchMode,
  tickMarket,
  toggleAgentsPaused,
  toggleEmergencyStop,
  updateOrderDraft
} from "../engine/simulation.js";

export function createPlatformStore() {
  const listeners = new Set();
  const state = createPlatformState();

  const notify = () => {
    listeners.forEach((listener) => listener(state));
  };

  const wrap = (mutator) => (...args) => {
    mutator(state, ...args);
    notify();
  };

  return {
    getState() {
      return state;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    actions: {
      switchMode: wrap(switchMode),
      setSelectedSymbol: wrap(setSelectedSymbol),
      updateOrderDraft: wrap(updateOrderDraft),
      executeManualOrder: wrap(executeManualOrder),
      tickMarket: wrap(tickMarket),
      toggleAgentsPaused: wrap(toggleAgentsPaused),
      toggleEmergencyStop: wrap(toggleEmergencyStop),
      liquidateAllPositions: wrap(liquidateAllPositions),
      resetDemoAccount: wrap(resetDemoAccount)
    }
  };
}

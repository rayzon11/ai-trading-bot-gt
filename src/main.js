import { createPlatformStore } from "./state/platform.js";
import { renderApp } from "./ui/render.js";

const root = document.getElementById("app");
const store = createPlatformStore();

function render() {
  renderApp(root, store.getState());
}

function coerceValue(target) {
  if (target.type === "number") {
    return Number(target.value);
  }

  return target.value;
}

root.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-action]");
  if (!trigger) {
    return;
  }

  const { action } = trigger.dataset;

  switch (action) {
    case "set-mode":
      store.actions.switchMode(trigger.dataset.mode);
      break;
    case "select-symbol":
      store.actions.setSelectedSymbol(trigger.dataset.symbol);
      break;
    case "toggle-agents":
      store.actions.toggleAgentsPaused();
      break;
    case "toggle-emergency":
      store.actions.toggleEmergencyStop();
      break;
    case "execute-order":
      store.actions.executeManualOrder();
      break;
    case "liquidate-all":
      store.actions.liquidateAllPositions();
      break;
    case "tick-market":
      store.actions.tickMarket();
      break;
    case "reset-demo":
      store.actions.resetDemoAccount();
      break;
    default:
      break;
  }
});

root.addEventListener("change", (event) => {
  const target = event.target;
  if (!target.matches("[data-field]")) {
    return;
  }

  store.actions.updateOrderDraft({
    [target.dataset.field]: coerceValue(target)
  });
});

store.subscribe(render);
render();

window.setInterval(() => {
  store.actions.tickMarket();
}, 3500);

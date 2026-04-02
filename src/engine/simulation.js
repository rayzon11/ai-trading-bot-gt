import {
  ACCOUNT_SEEDS,
  AGENT_BLUEPRINTS,
  ALERTS_SEED,
  API_STATUS_SEED,
  AUDIT_LOG_SEED,
  BACKTEST_SEED,
  BASE_WATCHLIST,
  CORRELATION_MATRIX_SEED,
  ENVIRONMENTS,
  LIQUIDITY_HEATMAP_SEED,
  NEWS_SEED,
  OPTIONS_FLOW_SEED,
  SECTOR_HEATMAP_SEED,
  SECURITY_POSTURE
} from "../data/seed.js";
import { buildPnlWaterfall, evaluateAgentCouncil } from "./agents.js";
import { summarizePerformance } from "./metrics.js";
import { buildBehaviorAnalytics, computeDriftReport, computePortfolioRisk } from "./risk.js";

function clone(value) {
  return structuredClone(value);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function round(value, decimals = 2) {
  return Number(value.toFixed(decimals));
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function choice(values) {
  return values[Math.floor(Math.random() * values.length)];
}

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function timeLabel() {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(new Date());
}

function getAsset(state, symbol) {
  return state.watchlist.find((asset) => asset.symbol === symbol) ?? state.watchlist[0];
}

function getActiveAccount(state) {
  return state.accounts[state.mode];
}

function availableBuyingPower(state) {
  return state.mode === "LIVE" ? getActiveAccount(state).remainingBudget : getActiveAccount(state).cash;
}

function updateWatchlistMarks(state) {
  state.watchlist.forEach((asset) => {
    asset.changePct = ((asset.price - asset.prevClose) / asset.prevClose) * 100;
  });
}

function routeForOrder(asset, draft) {
  const venue =
    asset.assetClass === "Crypto"
      ? "SOR > Binance > Coinbase"
      : asset.assetClass === "FX"
        ? "SOR > Primary ECN"
        : "SOR > NASDAQ > MEMX";

  if (draft.type === "TWAP" || draft.type === "VWAP") {
    return `${venue} > Algo Slice`;
  }

  if (draft.type === "ICEBERG") {
    return `${venue} > Hidden Reserve`;
  }

  if (draft.type === "OCO") {
    return `${venue} > Paired Trigger`;
  }

  return venue;
}

function quoteExecution(state, input = state.orderDraft) {
  const asset = getAsset(state, input.symbol);
  const side = input.side ?? "BUY";
  const notional = Number(input.notional ?? 0);
  const requestedQuantity = Number(input.quantity ?? (asset.price > 0 ? notional / asset.price : 0));
  const liquidityDivisor = asset.assetClass === "Crypto" ? 160 : asset.assetClass === "FX" ? 2400 : 110;
  const sizePressure = requestedQuantity / Math.max(asset.liquidityScore * liquidityDivisor, 1);
  const slippageBps = clamp(asset.spreadBps * 0.65 + asset.realizedVol * 0.09 + sizePressure * 2200, 2, 48);
  const impactBps = clamp(asset.spreadBps * 0.35 + sizePressure * 1200, 1, 24);
  const feesRate =
    asset.assetClass === "Crypto" ? 0.0011 : asset.assetClass === "FX" ? 0.0003 : 0.0005;
  const partialFillPct =
    input.type === "MARKET"
      ? 100
      : clamp(100 - sizePressure * 600, asset.assetClass === "FX" ? 86 : 72, 100);
  const expectedFillQty = requestedQuantity * (partialFillPct / 100);
  const filledNotional = expectedFillQty * asset.price;
  const slippage = filledNotional * (slippageBps / 10000);
  const marketImpact = filledNotional * (impactBps / 10000);
  const fees = filledNotional * feesRate;
  const direction = side === "BUY" ? 1 : -1;
  const expectedPrice = asset.price * (1 + direction * (slippageBps + impactBps) / 10000);
  const position = getActiveAccount(state).positions.find((item) => item.symbol === asset.symbol);
  const grossCost = filledNotional + fees + slippage + marketImpact;
  const allowed =
    side === "BUY"
      ? grossCost <= availableBuyingPower(state)
      : Boolean(position) && position.quantity >= expectedFillQty;

  return {
    asset,
    side,
    type: input.type ?? "LIMIT",
    algo: input.algo ?? "VWAP",
    route: routeForOrder(asset, input),
    notional: filledNotional,
    expectedFillQty,
    expectedPrice,
    fees,
    slippage,
    marketImpact,
    latencyMs: Math.round(clamp(state.market.latencyMs + asset.spreadBps * 6 + sizePressure * 3000, 10, 500)),
    partialFillPct,
    grossCost,
    allowed,
    rejectionReason: allowed
      ? ""
      : side === "BUY"
        ? "Buying power is below projected cost after slippage and fees."
        : "Sell quantity exceeds the current position size."
  };
}

function buildOrderBook(asset) {
  const tick = asset.price * Math.max(asset.spreadBps / 10000, 0.0002);
  const levels = Array.from({ length: 5 }, (_, index) => {
    const level = index + 1;
    const bid = round(asset.price - tick * level, asset.assetClass === "FX" ? 5 : 2);
    const ask = round(asset.price + tick * level, asset.assetClass === "FX" ? 5 : 2);
    const size = Math.round(asset.liquidityScore * (18 - level * 2) * (asset.assetClass === "Crypto" ? 28 : 8));

    return { bid, ask, size };
  });

  return {
    bids: levels.map((level) => ({ price: level.bid, size: level.size })),
    asks: levels.map((level) => ({ price: level.ask, size: Math.round(level.size * 0.96) }))
  };
}

function addAlert(state, level, title, message) {
  state.alerts.unshift({
    id: uid("ALERT"),
    level,
    title,
    message,
    timestampLabel: "Just now"
  });
  state.alerts = state.alerts.slice(0, 8);
}

function addAudit(state, event, details) {
  state.auditLog.unshift({
    id: uid("LOG"),
    timestampLabel: timeLabel(),
    event,
    details
  });
  state.auditLog = state.auditLog.slice(0, 12);
}

function summarizeAccount(account, riskProfile) {
  const metrics = summarizePerformance(account);
  const averageSlippage =
    account.trades.reduce((total, trade) => total + (trade.slippage ?? 0), 0) / Math.max(account.trades.length, 1);
  const equity = riskProfile.equity;
  const totalPnl = account.realizedPnl + riskProfile.unrealizedPnl;

  return {
    equity,
    unrealizedPnl: riskProfile.unrealizedPnl,
    totalPnl,
    cash: account.cash,
    availableBudget: account.remainingBudget,
    positions: riskProfile.positions.length,
    openOrders: account.orders.length,
    averageSlippage,
    metrics,
    pnlPct: account.startingCapital === 0 ? 0 : totalPnl / account.startingCapital
  };
}

function refreshApiHealth(state) {
  state.apiStatus.forEach((api) => {
    api.latencyMs = Math.round(clamp(api.latencyMs + randomBetween(-14, 18), 24, 320));
    api.confidence = Math.round(clamp(api.confidence + randomBetween(-3, 3), 58, 99));
    api.status = api.confidence < 72 ? "Degraded" : api.latencyMs > 220 ? "Warm Standby" : "Healthy";
  });
}

function refreshHeatmaps(state) {
  state.sectorHeatmap.forEach((sector) => {
    sector.changePct = round(clamp(sector.changePct + randomBetween(-0.35, 0.35), -3.2, 3.4), 2);
    sector.liquidity = Math.round(clamp(sector.liquidity + randomBetween(-4, 4), 60, 98));
  });

  state.liquidityHeatmap.forEach((cell) => {
    cell.score = Math.round(clamp(cell.score + randomBetween(-3, 3), 60, 99));
  });
}

function maybeRotateRegime(state) {
  if (Math.random() > 0.16) {
    return;
  }

  state.market.regime = choice(["RISK-ON", "RISK-OFF", "NEUTRAL"]);
  addAudit(state, "Regime update", `Market intelligence core reclassified macro regime to ${state.market.regime}.`);
}

function applyMarketMove(asset, regime) {
  const volatilityFactor =
    asset.assetClass === "Crypto" ? 1.55 : asset.assetClass === "FX" ? 0.32 : asset.assetClass === "ETF" ? 0.74 : 1;
  const regimeBias =
    regime === "RISK-ON"
      ? asset.assetClass === "Crypto" || asset.assetClass === "Stock"
        ? 0.22
        : asset.symbol === "GLD"
          ? -0.12
          : 0.06
      : regime === "RISK-OFF"
        ? asset.symbol === "GLD"
          ? 0.24
          : -0.2
        : 0;
  const movePct = clamp((asset.momentum * 0.58 + asset.sentiment * 0.22 + regimeBias + randomBetween(-0.48, 0.48)) * volatilityFactor, -4.2, 4.2);
  asset.price = round(asset.price * (1 + movePct / 100), asset.assetClass === "FX" ? 5 : 2);
  asset.changePct = round(((asset.price - asset.prevClose) / asset.prevClose) * 100, 2);
  asset.momentum = clamp(asset.momentum * 0.72 + movePct / 3.5, -1, 1);
  asset.realizedVol = Math.round(clamp(asset.realizedVol + Math.abs(movePct) * 1.5 + randomBetween(-2, 2), 9, 72));
  asset.impliedVol = Math.round(clamp(asset.impliedVol + Math.abs(movePct) * 1.2 + randomBetween(-2, 2), 11, 84));
  asset.liquidityScore = Math.round(clamp(asset.liquidityScore - Math.abs(movePct) * 0.9 + randomBetween(-2, 2), 60, 99));
  asset.spreadBps = Math.round(clamp(asset.spreadBps + Math.abs(movePct) * 0.9 + randomBetween(-1, 1), 1, 18));
  asset.rsi = Math.round(clamp(asset.rsi + movePct * 4, 18, 82));
  asset.orderImbalance = round(clamp(asset.orderImbalance + movePct / 12, -0.35, 0.35), 2);
  asset.atr = round(clamp(asset.atr * (1 + Math.abs(movePct) / 40), asset.assetClass === "FX" ? 0.004 : 0.9, asset.assetClass === "Crypto" ? 3400 : 55), 2);
  asset.volume = Math.round(asset.volume * (1 + Math.abs(movePct) / 6));
  asset.ema20 = round(asset.ema20 * 0.92 + asset.price * 0.08, asset.assetClass === "FX" ? 5 : 2);
  asset.ema50 = round(asset.ema50 * 0.96 + asset.price * 0.04, asset.assetClass === "FX" ? 5 : 2);
  asset.ema200 = round(asset.ema200 * 0.985 + asset.price * 0.015, asset.assetClass === "FX" ? 5 : 2);
  asset.history.push(asset.price);
  asset.history = asset.history.slice(-20);
}

function maybeInjectNews(state) {
  if (Math.random() > 0.28) {
    return;
  }

  const mover = [...state.watchlist].sort((left, right) => Math.abs(right.changePct) - Math.abs(left.changePct))[0];
  const bullish = mover.changePct >= 0;
  state.news.unshift({
    id: uid("NEWS"),
    symbol: mover.symbol,
    source: choice(["Bloomberg", "NewsAPI", "Reddit Pulse", "Google Trends", "On-Chain"]),
    headline: bullish
      ? `${mover.symbol} extends higher as liquidity and sentiment remain supportive across the session.`
      : `${mover.symbol} softens as volatility rises and consensus alpha decays on lower conviction inputs.`,
    sentiment: bullish ? "Bullish" : "Bearish",
    impact: Math.round(clamp(62 + Math.abs(mover.changePct) * 8, 60, 96)),
    timestampLabel: "Just now"
  });
  state.news = state.news.slice(0, 8);
}

function settleTrade(state, input, source = "Manual Desk") {
  const account = getActiveAccount(state);
  const quote = quoteExecution(state, input);

  if (!quote.allowed || quote.expectedFillQty <= 0) {
    addAlert(state, "warning", "Order Rejected", quote.rejectionReason);
    addAudit(state, "Order rejected", `${input.side} ${input.symbol} was blocked. ${quote.rejectionReason}`);
    return false;
  }

  const existing = account.positions.find((position) => position.symbol === input.symbol);
  const sideMultiplier = input.side === "BUY" ? 1 : -1;
  const cashImpact = quote.notional + quote.fees + quote.slippage + quote.marketImpact;
  let realizedPnl = 0;

  if (input.side === "BUY") {
    if (existing) {
      const newQuantity = existing.quantity + quote.expectedFillQty;
      existing.averagePrice =
        (existing.averagePrice * existing.quantity + quote.expectedPrice * quote.expectedFillQty) / newQuantity;
      existing.quantity = round(newQuantity, input.symbol === "EURUSD" ? 2 : 6);
    } else {
      account.positions.push({
        symbol: input.symbol,
        quantity: round(quote.expectedFillQty, input.symbol === "EURUSD" ? 2 : 6),
        averagePrice: round(quote.expectedPrice, input.symbol === "EURUSD" ? 5 : 2),
        stopLossPct: Number(input.stopLossPct ?? state.orderDraft.stopLossPct),
        takeProfitPct: Number(input.takeProfitPct ?? state.orderDraft.takeProfitPct),
        thesis: `${source} deployment approved after consensus and routing checks.`
      });
    }

    account.cash = round(account.cash - cashImpact, 2);
    account.remainingBudget = round(Math.max(account.remainingBudget - cashImpact, 0), 2);
  } else if (existing) {
    const quantityToSell = Math.min(existing.quantity, quote.expectedFillQty);
    realizedPnl =
      (quote.expectedPrice - existing.averagePrice) * quantityToSell -
      quote.fees -
      quote.slippage -
      quote.marketImpact;
    existing.quantity = round(existing.quantity - quantityToSell, input.symbol === "EURUSD" ? 2 : 6);
    account.cash = round(account.cash + quote.notional - quote.fees - quote.slippage - quote.marketImpact, 2);
    account.remainingBudget = round(Math.min(account.dailyBudget, account.remainingBudget + quote.notional), 2);
    if (existing.quantity <= 0) {
      account.positions = account.positions.filter((position) => position !== existing);
    }
  }

  account.realizedPnl = round(account.realizedPnl + realizedPnl, 2);
  account.orders.unshift({
    id: uid(`${state.mode}-O`),
    symbol: input.symbol,
    side: input.side,
    type: input.type,
    status: quote.partialFillPct < 100 ? "Partially Filled" : "Filled",
    notional: round(quote.notional, 2),
    route: quote.route,
    timestampLabel: timeLabel()
  });
  account.orders = account.orders.slice(0, 10);
  account.trades.push({
    id: uid(`${state.mode}-T`),
    timestampLabel: timeLabel(),
    symbol: input.symbol,
    side: input.side,
    quantity: round(quote.expectedFillQty, input.symbol === "EURUSD" ? 2 : 6),
    price: round(quote.expectedPrice, input.symbol === "EURUSD" ? 5 : 2),
    type: input.type,
    fees: round(quote.fees, 2),
    slippage: round(quote.slippage, 2),
    marketImpact: round(quote.marketImpact, 2),
    realizedPnl: round(realizedPnl, 2),
    confidence: state.consensus?.confidence ?? 0,
    source
  });
  account.trades = account.trades.slice(-40);

  addAlert(
    state,
    "success",
    "Execution Confirmed",
    `${source} ${input.side} ${input.symbol} via ${quote.route} with ${Math.round(quote.partialFillPct)}% fill quality.`
  );
  addAudit(
    state,
    "Order filled",
    `${input.side} ${input.symbol} ${quote.expectedFillQty.toFixed(4)} units at ${quote.expectedPrice} via ${quote.route}.`
  );

  state.lastTradeDirection = sideMultiplier;
  return true;
}

function maybeAutoTrade(state) {
  if (state.agentsPaused || state.emergencyStop || state.consensus.action === "NO-TRADE") {
    return;
  }

  if (state.consensus.confidence < 83 || state.tickCount % 2 !== 0 || state.lastAutoTradeTick === state.tickCount) {
    return;
  }

  const notional = Math.min(state.consensus.recommendedNotional, Math.max(availableBuyingPower(state) * 0.18, 0));
  if (notional < 50) {
    return;
  }

  const selectedPosition = getActiveAccount(state).positions.find((position) => position.symbol === state.selectedSymbol);
  if (state.consensus.action === "SELL" && !selectedPosition) {
    return;
  }

  const executed = settleTrade(
    state,
    {
      symbol: state.selectedSymbol,
      side: state.consensus.action,
      type: "VWAP",
      algo: "VWAP",
      notional
    },
    state.metaAgent.name
  );

  if (executed) {
    state.lastAutoTradeTick = state.tickCount;
  }
}

function refreshDerivedState(state) {
  updateWatchlistMarks(state);

  for (const mode of Object.keys(state.accounts)) {
    const modeRisk = computePortfolioRisk({ ...state, mode });
    state.accounts[mode].positionsView = modeRisk.positions;
    state.accounts[mode].summary = summarizeAccount(state.accounts[mode], modeRisk);
  }

  const council = evaluateAgentCouncil(state);
  state.agents = council.agents;
  state.agentFeed = council.feed;
  state.learningReports = council.learningReports;
  state.consensus = council.consensus;
  state.metaAgent = council.metaAgent;
  state.leaderboard = council.leaderboard;
  state.signalBoard = council.signalBoard;
  state.risk = computePortfolioRisk(state);
  state.behaviorAnalytics = buildBehaviorAnalytics(state);
  state.orderPreview = quoteExecution(state);
  state.orderBook = buildOrderBook(getAsset(state, state.selectedSymbol));
  state.tradesTape = [...getActiveAccount(state).trades].slice(-8).reverse();
  state.pnlWaterfall = buildPnlWaterfall(getActiveAccount(state));
  state.backtest.drift = computeDriftReport(state);

  if (state.risk.triggerKillSwitch && !state.emergencyStop) {
    state.emergencyStop = true;
    addAlert(state, "danger", "Auto Kill-Switch", "Live risk guard forced the platform into risk-off mode.");
    addAudit(state, "Kill-switch", "Live-mode kill-switch activated after risk envelope breach.");
  }
}

export function createPlatformState() {
  const state = {
    environments: clone(ENVIRONMENTS),
    mode: "DEMO",
    selectedSymbol: "NVDA",
    orderDraft: {
      symbol: "NVDA",
      side: "BUY",
      type: "LIMIT",
      algo: "VWAP",
      notional: 120,
      stopLossPct: 2.2,
      takeProfitPct: 5.6
    },
    agentsPaused: false,
    emergencyStop: false,
    tickCount: 0,
    lastAutoTradeTick: -1,
    lastTickLabel: timeLabel(),
    market: {
      regime: "RISK-ON",
      latencyMs: 74,
      dataConfidence: 89,
      macroClassification: "Risk-On",
      confidenceScore: 89
    },
    watchlist: clone(BASE_WATCHLIST),
    agents: clone(AGENT_BLUEPRINTS),
    news: clone(NEWS_SEED),
    alerts: clone(ALERTS_SEED),
    auditLog: clone(AUDIT_LOG_SEED),
    apiStatus: clone(API_STATUS_SEED),
    sectorHeatmap: clone(SECTOR_HEATMAP_SEED),
    liquidityHeatmap: clone(LIQUIDITY_HEATMAP_SEED),
    correlationMatrix: clone(CORRELATION_MATRIX_SEED),
    optionsFlow: clone(OPTIONS_FLOW_SEED),
    securityPosture: clone(SECURITY_POSTURE),
    backtest: { ...clone(BACKTEST_SEED), drift: null },
    accounts: clone(ACCOUNT_SEEDS)
  };

  refreshDerivedState(state);
  return state;
}

export function switchMode(state, mode) {
  state.mode = mode;
  refreshDerivedState(state);
}

export function setSelectedSymbol(state, symbol) {
  state.selectedSymbol = symbol;
  state.orderDraft.symbol = symbol;
  refreshDerivedState(state);
}

export function updateOrderDraft(state, patch) {
  state.orderDraft = {
    ...state.orderDraft,
    ...patch
  };

  if (patch.symbol) {
    state.selectedSymbol = patch.symbol;
  }

  refreshDerivedState(state);
}

export function toggleAgentsPaused(state) {
  state.agentsPaused = !state.agentsPaused;
  addAlert(
    state,
    state.agentsPaused ? "warning" : "success",
    state.agentsPaused ? "Agents Paused" : "Agents Resumed",
    state.agentsPaused ? "Agent execution is paused by admin command." : "Meta-agent execution is live again."
  );
  addAudit(state, "Agent control", state.agentsPaused ? "All agents paused by admin." : "All agents resumed by admin.");
  refreshDerivedState(state);
}

export function toggleEmergencyStop(state) {
  state.emergencyStop = !state.emergencyStop;
  addAlert(
    state,
    state.emergencyStop ? "danger" : "success",
    state.emergencyStop ? "Emergency Stop" : "Emergency Stop Cleared",
    state.emergencyStop ? "All new executions are frozen." : "Execution freeze removed; risk controls remain active."
  );
  addAudit(
    state,
    "Emergency control",
    state.emergencyStop ? "Emergency stop engaged by admin." : "Emergency stop released by admin."
  );
  refreshDerivedState(state);
}

export function executeManualOrder(state) {
  if (state.emergencyStop) {
    addAlert(state, "danger", "Execution Frozen", "Emergency stop must be cleared before new trades can be placed.");
    return;
  }

  const executed = settleTrade(state, state.orderDraft, "Manual Desk");
  if (executed) {
    refreshDerivedState(state);
  }
}

export function liquidateAllPositions(state) {
  const positions = [...getActiveAccount(state).positionsView];
  if (!positions.length) {
    addAlert(state, "info", "No Positions", "There are no open positions to liquidate.");
    return;
  }

  positions.forEach((position) => {
    settleTrade(
      state,
      {
        symbol: position.symbol,
        side: "SELL",
        type: "MARKET",
        quantity: position.quantity,
        stopLossPct: position.stopLossPct,
        takeProfitPct: position.takeProfitPct
      },
      "Admin Liquidation"
    );
  });

  addAlert(state, "warning", "Liquidation Complete", "All active positions were flattened at current simulated market prices.");
  addAudit(state, "Portfolio liquidation", "Admin issued flatten-all command across the active environment.");
  refreshDerivedState(state);
}

export function resetDemoAccount(state) {
  state.accounts.DEMO = clone(ACCOUNT_SEEDS.DEMO);
  addAlert(state, "info", "Demo Reset", "Demo capital, positions, and order history were reset to the seeded baseline.");
  addAudit(state, "Demo reset", "Demo environment reset to baseline capital and trades.");
  refreshDerivedState(state);
}

export function tickMarket(state) {
  state.tickCount += 1;
  state.lastTickLabel = timeLabel();
  maybeRotateRegime(state);
  state.market.latencyMs = Math.round(clamp(state.market.latencyMs + randomBetween(-22, 26), 16, 280));
  state.market.dataConfidence = Math.round(clamp(state.market.dataConfidence + randomBetween(-4, 4), 62, 98));
  state.market.confidenceScore = state.market.dataConfidence;
  state.market.macroClassification = state.market.regime;
  state.watchlist.forEach((asset) => applyMarketMove(asset, state.market.regime));
  refreshApiHealth(state);
  refreshHeatmaps(state);
  maybeInjectNews(state);
  refreshDerivedState(state);
  maybeAutoTrade(state);

  if (state.lastAutoTradeTick === state.tickCount) {
    refreshDerivedState(state);
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function round(value, decimals = 2) {
  return Number(value.toFixed(decimals));
}

function assetMap(watchlist) {
  return new Map(watchlist.map((asset) => [asset.symbol, asset]));
}

export function computePortfolioRisk(state) {
  const account = state.accounts[state.mode];
  const assets = assetMap(state.watchlist);
  const positions = account.positions.map((position) => {
    const market = assets.get(position.symbol);
    const marketPrice = market?.price ?? position.averagePrice;
    const marketValue = position.quantity * marketPrice;
    const unrealizedPnl = (marketPrice - position.averagePrice) * position.quantity;

    return {
      ...position,
      marketPrice,
      marketValue,
      unrealizedPnl,
      assetClass: market?.assetClass ?? "Unknown",
      realizedVol: market?.realizedVol ?? 0
    };
  });

  const grossExposure = positions.reduce((total, position) => total + Math.abs(position.marketValue), 0);
  const unrealizedPnl = positions.reduce((total, position) => total + position.unrealizedPnl, 0);
  const equity = account.cash + grossExposure;
  const weightedVol =
    positions.reduce((total, position) => total + (position.marketValue / Math.max(equity, 1)) * position.realizedVol, 0) ||
    0;
  const concentration = positions.length
    ? Math.max(...positions.map((position) => position.marketValue)) / Math.max(grossExposure, 1)
    : 0;
  const var95 = round(equity * (weightedVol / 100) * 1.65 * 0.18, 2);
  const cvar95 = round(var95 * 1.23, 2);
  const exposureByAssetClass = positions.reduce((bucket, position) => {
    bucket[position.assetClass] = (bucket[position.assetClass] ?? 0) + position.marketValue;
    return bucket;
  }, {});
  const exposureRows = Object.entries(exposureByAssetClass)
    .map(([assetClass, value]) => ({
      assetClass,
      value,
      share: equity === 0 ? 0 : value / equity
    }))
    .sort((left, right) => right.value - left.value);
  const dailyPnl = round(account.realizedPnl + unrealizedPnl, 2);
  const maxDailyLoss = state.mode === "LIVE" ? round(account.dailyBudget * 0.08, 2) : 80;
  const volatilitySpikeProtection = state.watchlist.some(
    (asset) => asset.realizedVol > 58 && Math.abs(asset.changePct) > 3
  );
  const riskMeter = clamp(
    Math.round(2 + weightedVol / 7 + concentration * 6 + (dailyPnl < 0 ? Math.abs(dailyPnl) / 240 : 0)),
    1,
    10
  );
  const hedgeSuggestion =
    exposureRows[0]?.assetClass === "Crypto"
      ? "Trim digital asset beta or pair with inverse perpetual hedge."
      : exposureRows[0]?.assetClass === "Stock" || exposureRows[0]?.assetClass === "ETF"
        ? "Consider SH or short-dated SPY puts for portfolio-level hedge."
        : "Current exposure mix is balanced enough to avoid mandatory hedge deployment.";
  const triggerKillSwitch =
    state.mode === "LIVE" &&
    (Math.abs(Math.min(dailyPnl, 0)) > maxDailyLoss ||
      riskMeter >= 9 ||
      (volatilitySpikeProtection && state.market.dataConfidence < 72));

  return {
    positions,
    equity,
    unrealizedPnl,
    grossExposure,
    dailyPnl,
    weightedVol,
    var95,
    cvar95,
    concentration,
    riskMeter,
    maxDailyLoss,
    hedgeSuggestion,
    exposureRows,
    triggerKillSwitch,
    volatilitySpikeProtection
  };
}

export function buildBehaviorAnalytics(state) {
  const account = state.accounts[state.mode];
  const recentTrades = account.trades.slice(-6);
  const realizedTrades = recentTrades.filter((trade) => trade.realizedPnl !== 0);
  const overtrading = recentTrades.length >= 5;
  const revengeTrading =
    realizedTrades.length >= 3 &&
    realizedTrades.slice(-3).every((trade) => trade.realizedPnl < 0) &&
    recentTrades.slice(-3).every((trade, index, trades) => {
      if (index === 0) {
        return true;
      }

      return trades[index].quantity >= trades[index - 1].quantity;
    });
  const strategyDrift =
    state.consensus &&
    state.consensus.action !== "NO-TRADE" &&
    state.consensus.confidence < 68 &&
    recentTrades.length >= 4;

  return [
    {
      label: "Overtrading",
      status: overtrading ? "Watch" : "Contained",
      message: overtrading
        ? "Execution frequency is elevated; tighten confidence threshold or cool down after fills."
        : "Trade cadence remains inside the intended institutional pace."
    },
    {
      label: "Revenge Trading",
      status: revengeTrading ? "Detected" : "Clear",
      message: revengeTrading
        ? "Recent losing sequence is paired with larger sizing; meta-agent should reduce risk immediately."
        : "Sizing remains disciplined after adverse outcomes."
    },
    {
      label: "Strategy Drift",
      status: strategyDrift ? "Elevated" : "Stable",
      message: strategyDrift
        ? "Signal quality has softened while order flow stayed active; review whether execution is outrunning thesis quality."
        : "Current deployment still matches the top-ranked agent specializations."
    }
  ];
}

export function computeDriftReport(state) {
  const demo = state.accounts.DEMO.summary;
  const live = state.accounts.LIVE.summary;
  const sharpeGap = Math.abs((demo?.metrics.sharpe ?? 0) - (live?.metrics.sharpe ?? 0));
  const winRateGap = Math.abs((demo?.metrics.winRate ?? 0) - (live?.metrics.winRate ?? 0));
  const slippageGap = Math.abs((demo?.averageSlippage ?? 0) - (live?.averageSlippage ?? 0));

  return {
    score: Math.round(sharpeGap * 18 + winRateGap * 80 + slippageGap * 3),
    status: sharpeGap > 0.5 || slippageGap > 4 ? "Monitor" : "Aligned",
    message:
      sharpeGap > 0.5 || slippageGap > 4
        ? "Live execution quality is diverging from demo assumptions; tighten routing and cost controls."
        : "Demo and live profiles remain directionally aligned."
  };
}

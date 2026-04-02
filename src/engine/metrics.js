function average(values) {
  if (!values.length) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function standardDeviation(values) {
  if (values.length < 2) {
    return 0;
  }

  const mean = average(values);
  const variance = average(values.map((value) => (value - mean) ** 2));
  return Math.sqrt(variance);
}

function downsideDeviation(values) {
  const downside = values.filter((value) => value < 0);
  if (!downside.length) {
    return 0;
  }

  return standardDeviation(downside);
}

export function calculateReturns(equityCurve) {
  if (equityCurve.length < 2) {
    return [];
  }

  const returns = [];

  for (let index = 1; index < equityCurve.length; index += 1) {
    const previous = equityCurve[index - 1];
    const current = equityCurve[index];

    if (previous === 0) {
      continue;
    }

    returns.push((current - previous) / previous);
  }

  return returns;
}

export function calculateSharpeRatio(returns) {
  const deviation = standardDeviation(returns);
  if (!returns.length || deviation === 0) {
    return 0;
  }

  return (average(returns) / deviation) * Math.sqrt(252);
}

export function calculateSortinoRatio(returns) {
  const downside = downsideDeviation(returns);
  if (!returns.length || downside === 0) {
    return 0;
  }

  return (average(returns) / downside) * Math.sqrt(252);
}

export function calculateMaxDrawdown(equityCurve) {
  if (!equityCurve.length) {
    return 0;
  }

  let peak = equityCurve[0];
  let maxDrawdown = 0;

  for (const value of equityCurve) {
    peak = Math.max(peak, value);
    maxDrawdown = Math.min(maxDrawdown, (value - peak) / peak);
  }

  return Math.abs(maxDrawdown);
}

export function calculateCalmarRatio(returns, equityCurve) {
  const drawdown = calculateMaxDrawdown(equityCurve);
  if (!returns.length || drawdown === 0) {
    return 0;
  }

  return (average(returns) * 252) / drawdown;
}

export function calculateProfitFactor(trades) {
  const realizedTrades = trades.filter(
    (trade) => typeof trade.realizedPnl === "number" && trade.realizedPnl !== 0
  );

  if (!realizedTrades.length) {
    return 0;
  }

  const grossProfit = realizedTrades
    .filter((trade) => trade.realizedPnl > 0)
    .reduce((sum, trade) => sum + trade.realizedPnl, 0);
  const grossLoss = Math.abs(
    realizedTrades
      .filter((trade) => trade.realizedPnl < 0)
      .reduce((sum, trade) => sum + trade.realizedPnl, 0)
  );

  if (grossLoss === 0) {
    return grossProfit > 0 ? grossProfit : 0;
  }

  return grossProfit / grossLoss;
}

export function calculateWinRate(trades) {
  const realizedTrades = trades.filter(
    (trade) => typeof trade.realizedPnl === "number" && trade.realizedPnl !== 0
  );

  if (!realizedTrades.length) {
    return 0;
  }

  const winners = realizedTrades.filter((trade) => trade.realizedPnl > 0).length;
  return winners / realizedTrades.length;
}

export function summarizePerformance(account) {
  const returns = calculateReturns(account.equityCurve);
  const sharpe = calculateSharpeRatio(returns);
  const sortino = calculateSortinoRatio(returns);
  const maxDrawdown = calculateMaxDrawdown(account.equityCurve);
  const calmar = calculateCalmarRatio(returns, account.equityCurve);
  const profitFactor = calculateProfitFactor(account.trades);
  const winRate = calculateWinRate(account.trades);

  return {
    sharpe,
    sortino,
    maxDrawdown,
    calmar,
    profitFactor,
    winRate
  };
}

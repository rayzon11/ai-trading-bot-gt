function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function sum(values) {
  return values.reduce((total, value) => total + value, 0);
}

function specialtyBias(agent, asset, state) {
  const headlineImpact = state.news
    .filter((item) => item.symbol === asset.symbol || item.symbol === "MACRO")
    .reduce((total, item) => {
      const sentiment =
        item.sentiment === "Bullish" ? 0.22 : item.sentiment === "Bearish" ? -0.22 : 0.04;
      return total + sentiment * (item.impact / 100);
    }, 0);

  const regimeBias =
    state.market.regime === "RISK-ON"
      ? asset.assetClass === "Crypto" || asset.sector.includes("Tech")
        ? 0.28
        : -0.04
      : state.market.regime === "RISK-OFF"
        ? asset.sector === "Precious Metals"
          ? 0.32
          : -0.21
        : 0.08;

  switch (agent.specialty) {
    case "Trend Following":
      return asset.momentum * 1.5 + (asset.price > asset.ema20 ? 0.25 : -0.18) + regimeBias;
    case "Mean Reversion":
      return (
        (asset.rsi < 38 ? 0.68 : asset.rsi > 66 ? -0.64 : 0.04) -
        asset.changePct / 4 +
        headlineImpact * 0.4
      );
    case "News Reaction":
      return headlineImpact * 1.35 + asset.sentiment * 0.8 + asset.orderImbalance * 0.5;
    case "Arbitrage":
      return asset.assetClass === "Crypto"
        ? 0.42 + asset.spreadBps / 30 - asset.impliedVol / 120
        : asset.spreadBps / 40 - asset.realizedVol / 180;
    case "Market Making":
      return asset.spreadBps / 18 + asset.liquidityScore / 220 - asset.orderImbalance;
    case "Macro Strategy":
      return regimeBias * 1.4 + asset.sentiment * 0.7 + asset.momentum * 0.5;
    default:
      return asset.momentum;
  }
}

function horizonForAgent(agent, confidence) {
  if (agent.specialty === "Market Making") {
    return "Scalp";
  }

  if (agent.specialty === "Arbitrage") {
    return "Intraday";
  }

  return confidence > 82 ? "Swing" : "Intraday";
}

function buildAgentVote(agent, asset, state) {
  const bias = specialtyBias(agent, asset, state);
  const riskPenalty = asset.realizedVol / 120 + (state.market.dataConfidence < 75 ? 0.14 : 0);
  const convictionBase = Math.abs(bias) * 26 + agent.skillLevel * 2.9 + agent.accuracy * 0.18;
  const confidence = clamp(convictionBase - riskPenalty * 12, 42, 97);
  const action =
    state.agentsPaused || confidence < 58
      ? "HOLD"
      : bias > 0.36
        ? "BUY"
        : bias < -0.36
          ? "SELL"
          : "HOLD";
  const active = !state.agentsPaused && !(agent.drawdown > 9.5 && agent.historicalSharpe < 1.5);
  const dataSummary = `${asset.symbol} momentum ${asset.momentum.toFixed(2)}, liquidity ${asset.liquidityScore}/100, realized vol ${asset.realizedVol}%`;
  const riskSummary =
    asset.realizedVol > 40
      ? "Elevated realized volatility demands smaller size and tighter kill-switch monitoring."
      : "Liquidity and spread conditions remain tradable within current risk limits.";
  const thesis =
    action === "BUY"
      ? `Bias is long because ${agent.specialty.toLowerCase()} factors align with improving breadth and positive microstructure.`
      : action === "SELL"
        ? `Bias is short because ${agent.specialty.toLowerCase()} factors show exhaustion against the current liquidity regime.`
        : "Signal quality is mixed, so preserving capital outranks forcing a marginal trade.";

  return {
    ...agent,
    active,
    action,
    confidence,
    bias,
    horizon: horizonForAgent(agent, confidence),
    riskClass: asset.realizedVol > 44 ? "High" : asset.realizedVol > 24 ? "Medium" : "Low",
    thesis,
    dataSummary,
    riskSummary,
    allocationWeight: active ? clamp((agent.skillLevel * agent.accuracy) / 950, 0.35, 1.35) : 0.1,
    dailyPnl: agent.dailyPnl + Math.round((bias * 110 + confidence * 6) * (active ? 1 : 0.3))
  };
}

function voteScores(votes) {
  return votes.reduce(
    (scores, vote) => {
      const weight = vote.allocationWeight * (vote.confidence / 100);
      scores[vote.action] += weight;
      return scores;
    },
    { BUY: 0, SELL: 0, HOLD: 0 }
  );
}

function topActionFromScores(scores) {
  const entries = Object.entries(scores).sort((left, right) => right[1] - left[1]);
  const [winner, winnerScore] = entries[0];
  const runnerUpScore = entries[1]?.[1] ?? 0;

  return {
    winner,
    winnerScore,
    margin: winnerScore - runnerUpScore
  };
}

function actionForOpportunity(score, confidence) {
  if (confidence < 60) {
    return "HOLD";
  }

  if (score > 0.4) {
    return "BUY";
  }

  if (score < -0.4) {
    return "SELL";
  }

  return "HOLD";
}

function scoreAssetOpportunity(asset, state) {
  const macroBias =
    state.market.regime === "RISK-ON"
      ? asset.assetClass === "Crypto" || asset.assetClass === "Stock"
        ? 0.34
        : -0.08
      : state.market.regime === "RISK-OFF"
        ? asset.symbol === "GLD"
          ? 0.42
          : -0.22
        : 0;
  const score =
    asset.momentum * 1.45 +
    asset.sentiment * 0.8 +
    asset.orderImbalance * 0.7 +
    macroBias -
    asset.spreadBps / 38;
  const confidence = clamp(
    49 + Math.abs(score) * 18 + asset.liquidityScore * 0.16 - asset.impliedVol * 0.08,
    40,
    96
  );

  return {
    symbol: asset.symbol,
    action: actionForOpportunity(score, confidence),
    confidence,
    score,
    horizon:
      asset.realizedVol > 45 ? "Scalp" : Math.abs(asset.momentum) > 0.55 ? "Swing" : "Intraday",
    riskClass: asset.realizedVol > 42 ? "High" : asset.realizedVol > 22 ? "Medium" : "Low"
  };
}

export function evaluateAgentCouncil(state) {
  const selectedAsset = state.watchlist.find((asset) => asset.symbol === state.selectedSymbol) ?? state.watchlist[0];
  const votes = state.agents.map((agent) => buildAgentVote(agent, selectedAsset, state));
  const scores = voteScores(votes);
  const { winner, winnerScore, margin } = topActionFromScores(scores);
  const availableBudget =
    state.mode === "LIVE"
      ? state.accounts.LIVE.remainingBudget
      : state.accounts.DEMO.cash;
  const rawConfidence = clamp(54 + margin * 16 + winnerScore * 6, 45, 97);
  const action =
    state.agentsPaused || rawConfidence < 64 || winner === "HOLD" ? "NO-TRADE" : winner;
  const horizonVotes = votes.reduce((accumulator, vote) => {
    accumulator[vote.horizon] = (accumulator[vote.horizon] ?? 0) + 1;
    return accumulator;
  }, {});
  const timeHorizon = Object.entries(horizonVotes).sort((left, right) => right[1] - left[1])[0]?.[0] ?? "Intraday";
  const recommendedNotional =
    action === "NO-TRADE"
      ? 0
      : clamp(availableBudget * 0.18 * (rawConfidence / 80), 50, Math.max(availableBudget * 0.42, 50));
  const disabledAgents = votes.filter((vote) => !vote.active).map((vote) => vote.name);
  const overrideReason =
    rawConfidence < 64
      ? "Conflict resolver enforced no-trade because weighted conviction is below threshold."
      : disabledAgents.length
        ? `Meta-Agent reduced influence from weak agents: ${disabledAgents.join(", ")}.`
        : "Meta-Agent confirms consensus and capital allocation.";
  const signalBoard = state.watchlist
    .map((asset) => ({
      ...scoreAssetOpportunity(asset, state),
      name: asset.name
    }))
    .sort((left, right) => Math.abs(right.score) - Math.abs(left.score))
    .slice(0, 6);
  const leaderboard = [...votes].sort((left, right) => right.historicalSharpe - left.historicalSharpe);

  return {
    agents: votes,
    feed: votes
      .sort((left, right) => right.confidence - left.confidence)
      .map((vote) => ({
        id: vote.id,
        name: vote.name,
        action: vote.action,
        confidence: vote.confidence,
        message: vote.thesis
      })),
    learningReports: votes
      .sort((left, right) => right.skillLevel - left.skillLevel)
      .map((vote) => ({
        id: vote.id,
        name: vote.name,
        note: vote.learningFocus,
        delta:
          vote.action === "HOLD"
            ? "No deployment change; preserving optionality."
            : `Confidence ${vote.confidence.toFixed(0)} with ${vote.horizon.toLowerCase()} horizon bias.`
      })),
    consensus: {
      action,
      confidence: rawConfidence,
      riskClassification: selectedAsset.realizedVol > 42 ? "High" : selectedAsset.realizedVol > 24 ? "Medium" : "Low",
      timeHorizon,
      recommendedNotional,
      voteBreakdown: {
        buy: votes.filter((vote) => vote.action === "BUY").length,
        sell: votes.filter((vote) => vote.action === "SELL").length,
        hold: votes.filter((vote) => vote.action === "HOLD").length
      },
      weightedScores: scores,
      overrideReason,
      summary:
        action === "NO-TRADE"
          ? "Consensus engine prefers patience while cross-asset evidence remains mixed."
          : `${action} signal supported by ${winnerScore.toFixed(2)} weighted conviction and ${rawConfidence.toFixed(
              0
            )} confidence.`
    },
    metaAgent: {
      name: "Helios Meta-Agent",
      capitalBias: action === "BUY" ? "Deploy" : action === "SELL" ? "De-risk" : "Preserve",
      disabledAgents,
      note: overrideReason
    },
    leaderboard,
    signalBoard
  };
}

export function buildPnlWaterfall(account) {
  const realized = account.realizedPnl;
  const fees = sum(account.trades.map((trade) => trade.fees ?? 0));
  const slippage = sum(account.trades.map((trade) => trade.slippage ?? 0));
  const impact = sum(account.trades.map((trade) => trade.marketImpact ?? 0));

  return [
    { label: "Realized", value: realized },
    { label: "Fees", value: -fees },
    { label: "Slippage", value: -slippage },
    { label: "Impact", value: -impact }
  ];
}

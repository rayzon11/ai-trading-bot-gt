export const ENVIRONMENTS = {
  DEMO: {
    id: "DEMO",
    label: "Demo Mode",
    startingCapital: 1000,
    dailyBudget: 1000,
    description: "Virtual capital with realistic execution friction and learning-safe simulation."
  },
  LIVE: {
    id: "LIVE",
    label: "Live Mode",
    startingCapital: 25000,
    dailyBudget: 8000,
    description: "Real capital lane with admin budget caps, hard risk gates, and immediate overrides."
  }
};

export const BASE_WATCHLIST = [
  {
    symbol: "NVDA",
    name: "NVIDIA",
    assetClass: "Stock",
    sector: "Semiconductors",
    venue: "NASDAQ",
    price: 878.42,
    prevClose: 860.18,
    volume: 42153000,
    spreadBps: 4,
    liquidityScore: 91,
    momentum: 0.82,
    atr: 24.8,
    realizedVol: 31,
    impliedVol: 38,
    sentiment: 0.74,
    rsi: 66,
    ema20: 849.5,
    ema50: 821.2,
    ema200: 702.1,
    orderImbalance: 0.18,
    depthScore: 92,
    history: [819, 824, 831, 836, 841, 847, 851, 857, 863, 868, 872, 878]
  },
  {
    symbol: "AAPL",
    name: "Apple",
    assetClass: "Stock",
    sector: "Mega Cap Tech",
    venue: "NASDAQ",
    price: 198.54,
    prevClose: 196.82,
    volume: 37812000,
    spreadBps: 3,
    liquidityScore: 95,
    momentum: 0.36,
    atr: 4.2,
    realizedVol: 19,
    impliedVol: 24,
    sentiment: 0.44,
    rsi: 59,
    ema20: 194.1,
    ema50: 191.3,
    ema200: 181.4,
    orderImbalance: 0.09,
    depthScore: 96,
    history: [187, 188, 189, 190, 191.5, 192.2, 193.1, 194.4, 195.1, 196.4, 197.6, 198.54]
  },
  {
    symbol: "MSFT",
    name: "Microsoft",
    assetClass: "Stock",
    sector: "Cloud",
    venue: "NASDAQ",
    price: 426.9,
    prevClose: 421.38,
    volume: 19150000,
    spreadBps: 3,
    liquidityScore: 93,
    momentum: 0.48,
    atr: 7.8,
    realizedVol: 22,
    impliedVol: 25,
    sentiment: 0.51,
    rsi: 61,
    ema20: 418.7,
    ema50: 412.6,
    ema200: 389.2,
    orderImbalance: 0.11,
    depthScore: 94,
    history: [406, 408, 409, 411, 413, 416, 418, 420, 421, 423, 425, 426.9]
  },
  {
    symbol: "SPY",
    name: "SPDR S&P 500 ETF",
    assetClass: "ETF",
    sector: "Index",
    venue: "NYSE Arca",
    price: 525.16,
    prevClose: 521.44,
    volume: 64210000,
    spreadBps: 2,
    liquidityScore: 97,
    momentum: 0.31,
    atr: 6.3,
    realizedVol: 17,
    impliedVol: 21,
    sentiment: 0.33,
    rsi: 58,
    ema20: 519.7,
    ema50: 514.6,
    ema200: 486.8,
    orderImbalance: 0.07,
    depthScore: 98,
    history: [506, 507, 509, 511, 513, 515, 517, 519, 520, 522, 523.5, 525.16]
  },
  {
    symbol: "GLD",
    name: "SPDR Gold Shares",
    assetClass: "ETF",
    sector: "Precious Metals",
    venue: "NYSE Arca",
    price: 224.3,
    prevClose: 225.18,
    volume: 7630000,
    spreadBps: 6,
    liquidityScore: 84,
    momentum: -0.18,
    atr: 2.9,
    realizedVol: 14,
    impliedVol: 18,
    sentiment: -0.08,
    rsi: 46,
    ema20: 225.7,
    ema50: 223.2,
    ema200: 210.5,
    orderImbalance: -0.05,
    depthScore: 85,
    history: [228, 227.8, 227.4, 226.9, 226.5, 226.1, 225.8, 225.5, 225.1, 224.8, 224.5, 224.3]
  },
  {
    symbol: "XLF",
    name: "Financial Select Sector SPDR",
    assetClass: "ETF",
    sector: "Financials",
    venue: "NYSE Arca",
    price: 49.82,
    prevClose: 49.14,
    volume: 16420000,
    spreadBps: 5,
    liquidityScore: 86,
    momentum: 0.27,
    atr: 1.2,
    realizedVol: 18,
    impliedVol: 23,
    sentiment: 0.26,
    rsi: 57,
    ema20: 49.1,
    ema50: 48.6,
    ema200: 44.3,
    orderImbalance: 0.08,
    depthScore: 87,
    history: [47.6, 47.8, 48.1, 48.4, 48.6, 48.8, 49.0, 49.1, 49.3, 49.5, 49.6, 49.82]
  },
  {
    symbol: "BTC-USD",
    name: "Bitcoin",
    assetClass: "Crypto",
    sector: "Digital Assets",
    venue: "Binance / Coinbase",
    price: 84320,
    prevClose: 82540,
    volume: 28450000000,
    spreadBps: 9,
    liquidityScore: 93,
    momentum: 0.64,
    atr: 2150,
    realizedVol: 48,
    impliedVol: 55,
    sentiment: 0.63,
    rsi: 64,
    ema20: 81780,
    ema50: 79320,
    ema200: 68240,
    orderImbalance: 0.14,
    depthScore: 90,
    history: [77100, 77900, 78820, 79610, 80320, 81210, 82140, 82720, 83210, 83780, 84050, 84320]
  },
  {
    symbol: "ETH-USD",
    name: "Ethereum",
    assetClass: "Crypto",
    sector: "Digital Assets",
    venue: "Binance / Coinbase",
    price: 4692,
    prevClose: 4558,
    volume: 15430000000,
    spreadBps: 10,
    liquidityScore: 89,
    momentum: 0.59,
    atr: 158,
    realizedVol: 52,
    impliedVol: 61,
    sentiment: 0.56,
    rsi: 63,
    ema20: 4478,
    ema50: 4310,
    ema200: 3515,
    orderImbalance: 0.12,
    depthScore: 87,
    history: [4150, 4210, 4280, 4345, 4410, 4488, 4540, 4582, 4618, 4655, 4676, 4692]
  },
  {
    symbol: "EURUSD",
    name: "Euro / US Dollar",
    assetClass: "FX",
    sector: "G10 FX",
    venue: "ECN",
    price: 1.0863,
    prevClose: 1.0821,
    volume: 0,
    spreadBps: 2,
    liquidityScore: 96,
    momentum: 0.24,
    atr: 0.0084,
    realizedVol: 11,
    impliedVol: 13,
    sentiment: 0.12,
    rsi: 55,
    ema20: 1.0838,
    ema50: 1.0804,
    ema200: 1.0712,
    orderImbalance: 0.04,
    depthScore: 97,
    history: [1.074, 1.075, 1.0762, 1.0771, 1.0785, 1.0792, 1.0804, 1.0817, 1.0824, 1.0839, 1.0851, 1.0863]
  }
];

export const AGENT_BLUEPRINTS = [
  {
    id: "atlas-trend",
    name: "Atlas Trend",
    specialty: "Trend Following",
    skillLevel: 9,
    riskTolerance: "Moderate",
    maxRiskPct: 1.4,
    accuracy: 74,
    historicalSharpe: 2.28,
    winRate: 63,
    drawdown: 4.8,
    dailyPnl: 1820,
    learningFocus: "Tighten late-stage breakout filters during liquidity fade."
  },
  {
    id: "sigma-mean",
    name: "Sigma Mean",
    specialty: "Mean Reversion",
    skillLevel: 8,
    riskTolerance: "Measured",
    maxRiskPct: 1.1,
    accuracy: 68,
    historicalSharpe: 1.76,
    winRate: 58,
    drawdown: 5.4,
    dailyPnl: 910,
    learningFocus: "Reduce fade attempts when macro breadth stays above 70th percentile."
  },
  {
    id: "pulse-news",
    name: "Pulse News",
    specialty: "News Reaction",
    skillLevel: 8,
    riskTolerance: "Adaptive",
    maxRiskPct: 1.2,
    accuracy: 71,
    historicalSharpe: 1.94,
    winRate: 61,
    drawdown: 6.1,
    dailyPnl: 1240,
    learningFocus: "Improve source credibility weighting for social and alt-data spikes."
  },
  {
    id: "basis-arb",
    name: "Basis Arb",
    specialty: "Arbitrage",
    skillLevel: 7,
    riskTolerance: "Low",
    maxRiskPct: 0.9,
    accuracy: 66,
    historicalSharpe: 1.48,
    winRate: 57,
    drawdown: 3.9,
    dailyPnl: 640,
    learningFocus: "Route more crypto basis trades only when spread persistence exceeds 18 seconds."
  },
  {
    id: "mosaic-maker",
    name: "Mosaic Maker",
    specialty: "Market Making",
    skillLevel: 7,
    riskTolerance: "Low",
    maxRiskPct: 0.8,
    accuracy: 65,
    historicalSharpe: 1.31,
    winRate: 55,
    drawdown: 3.4,
    dailyPnl: 520,
    learningFocus: "Cut quote skew sooner when adverse selection probability rises."
  },
  {
    id: "helix-macro",
    name: "Helix Macro",
    specialty: "Macro Strategy",
    skillLevel: 10,
    riskTolerance: "Moderate",
    maxRiskPct: 1.6,
    accuracy: 77,
    historicalSharpe: 2.42,
    winRate: 64,
    drawdown: 5.1,
    dailyPnl: 2180,
    learningFocus: "Refine regime classification around inflation surprise and dollar strength crosswinds."
  }
];

export const API_STATUS_SEED = [
  { name: "Bloomberg", status: "Fallback Ready", latencyMs: 118, confidence: 96, category: "Primary Market Data" },
  { name: "Polygon.io", status: "Healthy", latencyMs: 44, confidence: 93, category: "Equities / Options" },
  { name: "CoinGecko", status: "Healthy", latencyMs: 61, confidence: 89, category: "Crypto Reference" },
  { name: "Binance", status: "Healthy", latencyMs: 28, confidence: 95, category: "Crypto Execution" },
  { name: "Alpha Vantage", status: "Warm Standby", latencyMs: 204, confidence: 71, category: "Backup Daily Feeds" },
  { name: "FRED", status: "Healthy", latencyMs: 86, confidence: 92, category: "Macro Data" },
  { name: "NewsAPI", status: "Healthy", latencyMs: 72, confidence: 84, category: "News / Sentiment" }
];

export const NEWS_SEED = [
  {
    id: "NEWS-1",
    symbol: "NVDA",
    source: "Bloomberg",
    headline: "Chip complex extends higher as hyperscaler capex beats expectations.",
    sentiment: "Bullish",
    impact: 88,
    timestampLabel: "2m ago"
  },
  {
    id: "NEWS-2",
    symbol: "BTC-USD",
    source: "On-Chain",
    headline: "Exchange reserves fall while ETF inflows remain constructive for spot crypto beta.",
    sentiment: "Bullish",
    impact: 84,
    timestampLabel: "5m ago"
  },
  {
    id: "NEWS-3",
    symbol: "EURUSD",
    source: "FRED / Macro Desk",
    headline: "Soft US labor pulse eases dollar pressure and lifts risk-on FX positioning.",
    sentiment: "Bullish",
    impact: 71,
    timestampLabel: "9m ago"
  },
  {
    id: "NEWS-4",
    symbol: "MACRO",
    source: "NewsAPI",
    headline: "Broad market breadth signals risk-on regime with credit spreads stable and volatility contained.",
    sentiment: "Neutral",
    impact: 67,
    timestampLabel: "14m ago"
  }
];

export const ALERTS_SEED = [
  {
    id: "ALERT-1",
    level: "info",
    title: "Volatility Shield",
    message: "Implied vol is elevated in crypto, but still below the live-mode hard stop threshold.",
    timestampLabel: "Just now"
  },
  {
    id: "ALERT-2",
    level: "success",
    title: "Meta-Agent Rebalance",
    message: "Capital weight shifted from Sigma Mean toward Atlas Trend after relative Sharpe expansion.",
    timestampLabel: "3m ago"
  }
];

export const AUDIT_LOG_SEED = [
  {
    id: "LOG-1",
    timestampLabel: "09:17:03",
    event: "Agent vote recorded",
    details: "Helix Macro voted BUY NVDA with 82 confidence after macro risk-on confirmation."
  },
  {
    id: "LOG-2",
    timestampLabel: "09:19:41",
    event: "Risk check passed",
    details: "Live daily loss guard and concentration limits remained within policy."
  },
  {
    id: "LOG-3",
    timestampLabel: "09:23:12",
    event: "Order routed",
    details: "VWAP child order for BTC-USD split across two venues to reduce impact."
  }
];

export const SECTOR_HEATMAP_SEED = [
  { label: "Semis", changePct: 2.8, liquidity: 93 },
  { label: "Software", changePct: 1.9, liquidity: 90 },
  { label: "Financials", changePct: 1.1, liquidity: 84 },
  { label: "Energy", changePct: -0.4, liquidity: 78 },
  { label: "Staples", changePct: -0.7, liquidity: 76 },
  { label: "Gold", changePct: -0.3, liquidity: 82 }
];

export const LIQUIDITY_HEATMAP_SEED = [
  { label: "NVDA", score: 91 },
  { label: "SPY", score: 97 },
  { label: "BTC-USD", score: 93 },
  { label: "ETH-USD", score: 89 },
  { label: "EURUSD", score: 96 },
  { label: "GLD", score: 84 }
];

export const CORRELATION_MATRIX_SEED = {
  labels: ["NVDA", "BTC", "SPY", "GLD", "EURUSD"],
  values: [
    [1.0, 0.42, 0.77, -0.18, -0.21],
    [0.42, 1.0, 0.58, -0.12, -0.29],
    [0.77, 0.58, 1.0, -0.24, -0.17],
    [-0.18, -0.12, -0.24, 1.0, 0.14],
    [-0.21, -0.29, -0.17, 0.14, 1.0]
  ]
};

export const OPTIONS_FLOW_SEED = [
  { symbol: "NVDA", bias: "Bullish", premium: "$12.4M", unusual: true },
  { symbol: "SPY", bias: "Hedge", premium: "$8.6M", unusual: false },
  { symbol: "BTC-USD", bias: "Bullish", premium: "$5.1M", unusual: true }
];

export const SECURITY_POSTURE = {
  encryption: "End-to-end encryption active",
  vault: "API key vault sealed",
  rbac: "RBAC policies enforced",
  ddos: "Edge mitigation healthy",
  adminLogging: "Immutable admin audit enabled",
  kyc: "KYC integration placeholder ready",
  aml: "AML surveillance placeholder ready"
};

export const BACKTEST_SEED = {
  cagr: 18.7,
  monteCarloWinProb: 67,
  stressLossPct: -8.4,
  driftScore: 14,
  demoSharpe: 1.92,
  liveSharpe: 1.54,
  notes: "Monte Carlo paths remain favorable, but live fills are lagging demo due to wider impact assumptions."
};

export const ACCOUNT_SEEDS = {
  DEMO: {
    startingCapital: 1000,
    cash: 611.12,
    dailyBudget: 1000,
    remainingBudget: 611.12,
    realizedPnl: 26.4,
    positions: [
      {
        symbol: "BTC-USD",
        quantity: 0.004,
        averagePrice: 78120,
        stopLossPct: 2.4,
        takeProfitPct: 5.2,
        thesis: "Momentum continuation with ETF flow tailwind."
      },
      {
        symbol: "XLF",
        quantity: 2,
        averagePrice: 48.2,
        stopLossPct: 1.8,
        takeProfitPct: 4.1,
        thesis: "Risk-on rotation into financial beta."
      }
    ],
    trades: [
      {
        id: "DEMO-T1",
        timestampLabel: "08:41:13",
        symbol: "BTC-USD",
        side: "BUY",
        quantity: 0.002,
        price: 77610,
        type: "VWAP",
        fees: 0.76,
        slippage: 4.2,
        marketImpact: 1.7,
        realizedPnl: 0,
        confidence: 82,
        source: "Meta-Agent"
      },
      {
        id: "DEMO-T2",
        timestampLabel: "08:58:40",
        symbol: "XLF",
        side: "BUY",
        quantity: 2,
        price: 48.2,
        type: "LIMIT",
        fees: 0.14,
        slippage: 0.02,
        marketImpact: 0.01,
        realizedPnl: 0,
        confidence: 71,
        source: "Atlas Trend"
      },
      {
        id: "DEMO-T3",
        timestampLabel: "09:03:52",
        symbol: "BTC-USD",
        side: "SELL",
        quantity: 0.001,
        price: 82110,
        type: "TAKE_PROFIT",
        fees: 0.41,
        slippage: 3.8,
        marketImpact: 1.3,
        realizedPnl: 4.19,
        confidence: 79,
        source: "Pulse News"
      },
      {
        id: "DEMO-T4",
        timestampLabel: "09:14:20",
        symbol: "BTC-USD",
        side: "BUY",
        quantity: 0.003,
        price: 78340,
        type: "LIMIT",
        fees: 0.93,
        slippage: 5.1,
        marketImpact: 2.2,
        realizedPnl: 0,
        confidence: 85,
        source: "Helix Macro"
      }
    ],
    orders: [
      {
        id: "DEMO-O1",
        symbol: "NVDA",
        side: "BUY",
        type: "TWAP",
        status: "Queued",
        notional: 120,
        route: "SOR > NASDAQ > BATS",
        timestampLabel: "09:16:08"
      },
      {
        id: "DEMO-O2",
        symbol: "BTC-USD",
        side: "SELL",
        type: "TRAILING_STOP",
        status: "Working",
        notional: 165,
        route: "SOR > Binance",
        timestampLabel: "09:19:54"
      }
    ],
    equityCurve: [1000, 1004, 998, 1011, 1018, 1014, 1022, 1029]
  },
  LIVE: {
    startingCapital: 25000,
    cash: 11980,
    dailyBudget: 8000,
    remainingBudget: 2740,
    realizedPnl: 684.2,
    positions: [
      {
        symbol: "NVDA",
        quantity: 6,
        averagePrice: 861.4,
        stopLossPct: 2.9,
        takeProfitPct: 6.2,
        thesis: "AI capex strength and persistent upside momentum."
      },
      {
        symbol: "BTC-USD",
        quantity: 0.03,
        averagePrice: 80120,
        stopLossPct: 3.1,
        takeProfitPct: 7.5,
        thesis: "Spot-led crypto strength with improving liquidity."
      },
      {
        symbol: "GLD",
        quantity: 10,
        averagePrice: 222.1,
        stopLossPct: 1.4,
        takeProfitPct: 3.6,
        thesis: "Macro hedge against rate-volatility spillover."
      }
    ],
    trades: [
      {
        id: "LIVE-T1",
        timestampLabel: "08:12:11",
        symbol: "NVDA",
        side: "BUY",
        quantity: 3,
        price: 854.2,
        type: "ICEBERG",
        fees: 1.92,
        slippage: 2.6,
        marketImpact: 1.1,
        realizedPnl: 0,
        confidence: 83,
        source: "Atlas Trend"
      },
      {
        id: "LIVE-T2",
        timestampLabel: "08:36:40",
        symbol: "GLD",
        side: "BUY",
        quantity: 10,
        price: 222.1,
        type: "LIMIT",
        fees: 0.92,
        slippage: 0.3,
        marketImpact: 0.18,
        realizedPnl: 0,
        confidence: 69,
        source: "Helix Macro"
      },
      {
        id: "LIVE-T3",
        timestampLabel: "08:57:03",
        symbol: "BTC-USD",
        side: "SELL",
        quantity: 0.01,
        price: 83240,
        type: "VWAP",
        fees: 2.14,
        slippage: 8.2,
        marketImpact: 3.6,
        realizedPnl: 28.5,
        confidence: 81,
        source: "Pulse News"
      },
      {
        id: "LIVE-T4",
        timestampLabel: "09:11:28",
        symbol: "NVDA",
        side: "BUY",
        quantity: 3,
        price: 868.6,
        type: "TWAP",
        fees: 2.04,
        slippage: 3.4,
        marketImpact: 1.5,
        realizedPnl: 0,
        confidence: 87,
        source: "Meta-Agent"
      }
    ],
    orders: [
      {
        id: "LIVE-O1",
        symbol: "EURUSD",
        side: "BUY",
        type: "OCO",
        status: "Working",
        notional: 2400,
        route: "SOR > Primary ECN",
        timestampLabel: "09:07:30"
      },
      {
        id: "LIVE-O2",
        symbol: "NVDA",
        side: "BUY",
        type: "ICEBERG",
        status: "Partially Filled",
        notional: 1750,
        route: "SOR > NASDAQ > MEMX",
        timestampLabel: "09:15:44"
      }
    ],
    equityCurve: [25000, 25080, 25120, 24990, 25210, 25370, 25420, 25618]
  }
};

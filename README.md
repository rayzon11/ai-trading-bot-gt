# Apex Council Trading Platform

Institutional-style multi-agent trading platform prototype built as a zero-dependency web app. It includes:

- Demo mode with a fixed `$1,000` start
- Live mode with admin-controlled daily deployment budgets
- Multi-agent signal fusion and a meta-agent allocator
- Risk engine, compliance log, performance analytics, and failsafe controls
- Responsive dark dashboard with order routing, order preview, watchlists, charts, and audit visibility

## Run locally

```bash
node server.mjs
```

Then open `http://127.0.0.1:4173`.

## What is implemented

- Simulated market data with spreads, slippage, market impact, partial fills, and latency
- Agent voting, confidence scoring, consensus generation, and learning reports
- Portfolio analytics including Sharpe, Sortino, max drawdown, Calmar, profit factor, and win rate
- Portfolio-level risk controls including VaR, CVaR, exposure tracking, behavior analytics, kill-switch logic, and hedging suggestions
- Admin controls for pausing agents, emergency stops, liquidating positions, and switching between environments
- Security, compliance, and performance-engine panels to map the broader platform architecture

## What is mocked

- External APIs such as Bloomberg, Polygon, CoinGecko, Binance, NewsAPI, FRED, and on-chain providers
- Real broker/exchange connectivity, KYC/AML providers, and immutable storage backends
- Reinforcement learning and strategy versioning are represented as productized UI/state hooks rather than full training jobs

The app is structured to make those integrations pluggable later.

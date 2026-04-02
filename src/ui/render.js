import {
  formatSignedCurrency,
  heatCellStyle,
  renderLineChart,
  renderRiskMeter,
  renderWaterfall
} from "./charts.js";

const ORDER_TYPES = [
  "MARKET",
  "LIMIT",
  "STOP_LOSS",
  "TAKE_PROFIT",
  "TRAILING_STOP",
  "TWAP",
  "VWAP",
  "ICEBERG",
  "OCO"
];

const ALGOS = ["VWAP", "TWAP", "SOR", "PASSIVE"];

function formatCurrency(value, digits = 2) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(value);
}

function formatPct(value, digits = 2) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(digits)}%`;
}

function toneForValue(value) {
  return value >= 0 ? "positive" : "negative";
}

function renderHeader(state) {
  const account = state.accounts[state.mode];
  const summary = account.summary;

  return `
    <header class="hero panel">
      <div class="hero-copy">
        <div class="eyebrow">Apex Council | Institutional AI Trading Platform</div>
        <h1>Multi-agent dealing room with demo/live capital lanes, consensus routing, and hard risk controls.</h1>
        <p>
          Capital preservation outranks hero trades. Every vote, fill, risk event, and admin override is visible in one operating surface.
        </p>
      </div>
      <div class="hero-actions">
        <div class="mode-toggle">
          ${Object.values(state.environments)
            .map(
              (env) => `
                <button class="mode-pill ${state.mode === env.id ? "active" : ""}" data-action="set-mode" data-mode="${env.id}">
                  ${env.label}
                </button>
              `
            )
            .join("")}
        </div>
        <div class="button-row">
          <button class="secondary" data-action="toggle-agents">${state.agentsPaused ? "Resume Agents" : "Pause Agents"}</button>
          <button class="${state.emergencyStop ? "success" : "danger"}" data-action="toggle-emergency">
            ${state.emergencyStop ? "Clear Emergency Stop" : "Emergency Stop"}
          </button>
          <button class="secondary" data-action="liquidate-all">Liquidate All</button>
          <button class="secondary" data-action="tick-market">Simulate Tick</button>
          ${state.mode === "DEMO" ? '<button class="secondary" data-action="reset-demo">Reset Demo</button>' : ""}
        </div>
      </div>
      <div class="hero-stats">
        <div class="stat-card">
          <span>Equity</span>
          <strong>${formatCurrency(summary.equity)}</strong>
          <small class="${toneForValue(summary.totalPnl)}">${formatSignedCurrency(summary.totalPnl)} total P&amp;L</small>
        </div>
        <div class="stat-card">
          <span>Market Regime</span>
          <strong>${state.market.regime}</strong>
          <small>${state.market.dataConfidence}/100 confidence</small>
        </div>
        <div class="stat-card">
          <span>Latency</span>
          <strong>${state.market.latencyMs}ms</strong>
          <small>Normalization layer active</small>
        </div>
        <div class="stat-card">
          <span>Risk Meter</span>
          <strong>${state.risk.riskMeter}/10</strong>
          <small>${state.risk.volatilitySpikeProtection ? "Vol spike protection armed" : "No hard spike alert"}</small>
        </div>
      </div>
    </header>
  `;
}

function renderWatchlist(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Watchlist</h2>
        <span>${state.watchlist.length} instruments</span>
      </div>
      <div class="watchlist-table">
        ${state.watchlist
          .map(
            (asset) => `
              <button class="watch-row ${state.selectedSymbol === asset.symbol ? "selected" : ""}" data-action="select-symbol" data-symbol="${asset.symbol}">
                <div>
                  <strong>${asset.symbol}</strong>
                  <small>${asset.assetClass}</small>
                </div>
                <div>
                  <strong>${asset.assetClass === "FX" ? asset.price.toFixed(5) : formatCurrency(asset.price, asset.price >= 1000 ? 0 : 2)}</strong>
                  <small class="${toneForValue(asset.changePct)}">${formatPct(asset.changePct)}</small>
                </div>
                <div>
                  <strong>${asset.liquidityScore}</strong>
                  <small>liq.</small>
                </div>
              </button>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderPortfolioCard(state) {
  const account = state.accounts[state.mode];
  const summary = account.summary;

  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Portfolio</h2>
        <span>${state.mode}</span>
      </div>
      <div class="stat-grid">
        <article>
          <span>Cash</span>
          <strong>${formatCurrency(summary.cash)}</strong>
        </article>
        <article>
          <span>Available Budget</span>
          <strong>${formatCurrency(summary.availableBudget)}</strong>
        </article>
        <article>
          <span>Realized / Unrealized</span>
          <strong>${formatSignedCurrency(account.realizedPnl)} / ${formatSignedCurrency(summary.unrealizedPnl)}</strong>
        </article>
        <article>
          <span>Sharpe / Sortino</span>
          <strong>${summary.metrics.sharpe.toFixed(2)} / ${summary.metrics.sortino.toFixed(2)}</strong>
        </article>
        <article>
          <span>Max Drawdown</span>
          <strong>${(summary.metrics.maxDrawdown * 100).toFixed(2)}%</strong>
        </article>
        <article>
          <span>Profit Factor</span>
          <strong>${summary.metrics.profitFactor.toFixed(2)}</strong>
        </article>
      </div>
    </section>
  `;
}

function renderLeaderboard(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Leaderboard</h2>
        <span>Sharpe-ranked</span>
      </div>
      <div class="leaderboard">
        ${state.leaderboard
          .map(
            (agent, index) => `
              <div class="leaderboard-row">
                <span>#${index + 1}</span>
                <div>
                  <strong>${agent.name}</strong>
                  <small>${agent.specialty}</small>
                </div>
                <div>
                  <strong>${agent.historicalSharpe.toFixed(2)}</strong>
                  <small>${agent.winRate}% win</small>
                </div>
              </div>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderHeroStage(state) {
  const asset = state.watchlist.find((item) => item.symbol === state.selectedSymbol);

  return `
    <section class="panel hero-stage">
      <div class="panel-head">
        <div>
          <h2>${asset.symbol} | ${asset.name}</h2>
          <span>${asset.venue} | ${asset.sector}</span>
        </div>
        <div class="hero-price">
          <strong>${asset.assetClass === "FX" ? asset.price.toFixed(5) : formatCurrency(asset.price, asset.price >= 1000 ? 0 : 2)}</strong>
          <small class="${toneForValue(asset.changePct)}">${formatPct(asset.changePct)}</small>
        </div>
      </div>
      <div class="chart-wrap">
        ${renderLineChart(asset.history, { width: 780, height: 250, tone: toneForValue(asset.changePct) === "positive" ? "teal" : "red" })}
      </div>
      <div class="indicator-grid">
        <article><span>RSI</span><strong>${asset.rsi}</strong></article>
        <article><span>EMA 20 / 50 / 200</span><strong>${asset.ema20} / ${asset.ema50} / ${asset.ema200}</strong></article>
        <article><span>ATR</span><strong>${asset.atr}</strong></article>
        <article><span>Realized / Implied Vol</span><strong>${asset.realizedVol}% / ${asset.impliedVol}%</strong></article>
        <article><span>Spread</span><strong>${asset.spreadBps} bps</strong></article>
        <article><span>Liquidity</span><strong>${asset.liquidityScore}/100</strong></article>
      </div>
    </section>
  `;
}

function renderConsensus(state) {
  const consensus = state.consensus;

  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Consensus Engine</h2>
        <span>${state.metaAgent.name}</span>
      </div>
      <div class="consensus-banner ${consensus.action === "BUY" ? "buy" : consensus.action === "SELL" ? "sell" : "neutral"}">
        <div>
          <span>Decision</span>
          <strong>${consensus.action}</strong>
        </div>
        <div>
          <span>Confidence</span>
          <strong>${consensus.confidence.toFixed(0)}%</strong>
        </div>
        <div>
          <span>Horizon</span>
          <strong>${consensus.timeHorizon}</strong>
        </div>
        <div>
          <span>Risk Class</span>
          <strong>${consensus.riskClassification}</strong>
        </div>
        <div>
          <span>Suggested Size</span>
          <strong>${formatCurrency(consensus.recommendedNotional)}</strong>
        </div>
      </div>
      <p class="panel-copy">${consensus.summary}</p>
      <p class="panel-copy subtle">${consensus.overrideReason}</p>
      <div class="vote-grid">
        <article><span>BUY</span><strong>${consensus.voteBreakdown.buy}</strong></article>
        <article><span>SELL</span><strong>${consensus.voteBreakdown.sell}</strong></article>
        <article><span>HOLD</span><strong>${consensus.voteBreakdown.hold}</strong></article>
      </div>
    </section>
  `;
}

function renderSignals(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Signal Fusion</h2>
        <span>Conflict resolver weighted by skill and historical accuracy</span>
      </div>
      <div class="signal-board">
        ${state.signalBoard
          .map(
            (signal) => `
              <button class="signal-card" data-action="select-symbol" data-symbol="${signal.symbol}">
                <strong>${signal.symbol}</strong>
                <span>${signal.action}</span>
                <small>${signal.confidence.toFixed(0)}% | ${signal.horizon} | ${signal.riskClass}</small>
              </button>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderAgentCouncil(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Agent Communication</h2>
        <span>Thesis, data, risk, vote</span>
      </div>
      <div class="agent-grid">
        ${state.agents
          .map(
            (agent) => `
              <article class="agent-card">
                <div class="agent-top">
                  <div>
                    <h3>${agent.name}</h3>
                    <p>${agent.specialty} | Skill ${agent.skillLevel}/10</p>
                  </div>
                  <span class="agent-vote ${agent.action.toLowerCase()}">${agent.action}</span>
                </div>
                <div class="agent-metrics">
                  <span>Conf ${agent.confidence.toFixed(0)}%</span>
                  <span>Sharpe ${agent.historicalSharpe.toFixed(2)}</span>
                  <span>Win ${agent.winRate}%</span>
                </div>
                <p><strong>Thesis:</strong> ${agent.thesis}</p>
                <p><strong>Data:</strong> ${agent.dataSummary}</p>
                <p><strong>Risk:</strong> ${agent.riskSummary}</p>
              </article>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderOrderTicket(state) {
  const preview = state.orderPreview;
  const account = state.accounts[state.mode];

  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Trade Execution &amp; Routing</h2>
        <span>Smart Order Router</span>
      </div>
      <div class="ticket-grid">
        <label>
          <span>Symbol</span>
          <select data-field="symbol">
            ${state.watchlist
              .map(
                (asset) => `<option value="${asset.symbol}" ${state.orderDraft.symbol === asset.symbol ? "selected" : ""}>${asset.symbol}</option>`
              )
              .join("")}
          </select>
        </label>
        <label>
          <span>Side</span>
          <select data-field="side">
            ${["BUY", "SELL"].map((side) => `<option value="${side}" ${state.orderDraft.side === side ? "selected" : ""}>${side}</option>`).join("")}
          </select>
        </label>
        <label>
          <span>Order Type</span>
          <select data-field="type">
            ${ORDER_TYPES.map((type) => `<option value="${type}" ${state.orderDraft.type === type ? "selected" : ""}>${type}</option>`).join("")}
          </select>
        </label>
        <label>
          <span>Algo</span>
          <select data-field="algo">
            ${ALGOS.map((algo) => `<option value="${algo}" ${state.orderDraft.algo === algo ? "selected" : ""}>${algo}</option>`).join("")}
          </select>
        </label>
        <label>
          <span>Notional</span>
          <input type="number" min="25" step="25" data-field="notional" value="${state.orderDraft.notional}" />
        </label>
        <label>
          <span>Stop-Loss %</span>
          <input type="number" min="0.5" step="0.1" data-field="stopLossPct" value="${state.orderDraft.stopLossPct}" />
        </label>
        <label>
          <span>Take-Profit %</span>
          <input type="number" min="0.5" step="0.1" data-field="takeProfitPct" value="${state.orderDraft.takeProfitPct}" />
        </label>
        <label>
          <span>Buying Power</span>
          <input type="text" value="${formatCurrency(state.mode === "LIVE" ? account.remainingBudget : account.cash)}" disabled />
        </label>
      </div>
      <div class="preview-grid">
        <article><span>Route</span><strong>${preview.route}</strong></article>
        <article><span>Expected Fill</span><strong>${preview.expectedFillQty.toFixed(4)} units</strong></article>
        <article><span>Latency</span><strong>${preview.latencyMs}ms</strong></article>
        <article><span>Partial Fill</span><strong>${Math.round(preview.partialFillPct)}%</strong></article>
        <article><span>Slippage</span><strong>${formatCurrency(preview.slippage)}</strong></article>
        <article><span>Impact</span><strong>${formatCurrency(preview.marketImpact)}</strong></article>
        <article><span>Fees</span><strong>${formatCurrency(preview.fees)}</strong></article>
        <article><span>Projected Cost</span><strong>${formatCurrency(preview.grossCost)}</strong></article>
      </div>
      <p class="panel-copy subtle">${preview.allowed ? "Pre-trade checks passed." : preview.rejectionReason}</p>
      <button class="primary" data-action="execute-order" ${preview.allowed ? "" : "disabled"}>Execute Order</button>
    </section>
  `;
}

function renderOrderBook(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Order Book &amp; Tape</h2>
        <span>${state.selectedSymbol}</span>
      </div>
      <div class="book-grid">
        <div>
          <h3>Bids</h3>
          ${state.orderBook.bids.map((level) => `<div class="book-row"><span>${level.price}</span><strong>${level.size}</strong></div>`).join("")}
        </div>
        <div>
          <h3>Asks</h3>
          ${state.orderBook.asks.map((level) => `<div class="book-row"><span>${level.price}</span><strong>${level.size}</strong></div>`).join("")}
        </div>
      </div>
      <div class="trade-tape">
        ${state.tradesTape
          .map(
            (trade) => `
              <div class="tape-row">
                <span>${trade.timestampLabel}</span>
                <strong>${trade.side} ${trade.symbol}</strong>
                <span>${trade.quantity}</span>
                <span>${trade.price}</span>
              </div>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderNews(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>News &amp; Alternative Data</h2>
        <span>NewsAPI, social, trends, on-chain</span>
      </div>
      <div class="news-feed">
        ${state.news
          .map(
            (item) => `
              <article class="news-card">
                <div class="news-top">
                  <strong>${item.symbol}</strong>
                  <span>${item.timestampLabel}</span>
                </div>
                <p>${item.headline}</p>
                <small>${item.source} | ${item.sentiment} | Impact ${item.impact}</small>
              </article>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderAlerts(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Alerts</h2>
        <span>Failsafe + admin stream</span>
      </div>
      <div class="alert-feed">
        ${state.alerts
          .map(
            (alert) => `
              <article class="alert-card ${alert.level}">
                <strong>${alert.title}</strong>
                <p>${alert.message}</p>
                <small>${alert.timestampLabel}</small>
              </article>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderPositions(state) {
  const rows = state.accounts[state.mode].positionsView;

  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Positions</h2>
        <span>${rows.length} open</span>
      </div>
      <div class="table">
        <div class="table-head">
          <span>Symbol</span><span>Qty</span><span>Avg</span><span>Market</span><span>Unrealized</span>
        </div>
        ${rows
          .map(
            (row) => `
              <div class="table-row">
                <strong>${row.symbol}</strong>
                <span>${row.quantity}</span>
                <span>${row.averagePrice}</span>
                <span>${row.marketPrice}</span>
                <span class="${toneForValue(row.unrealizedPnl)}">${formatSignedCurrency(row.unrealizedPnl)}</span>
              </div>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderOrders(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Orders</h2>
        <span>Execution queue</span>
      </div>
      <div class="table">
        <div class="table-head">
          <span>Time</span><span>Symbol</span><span>Side</span><span>Type</span><span>Status</span>
        </div>
        ${state.accounts[state.mode].orders
          .map(
            (order) => `
              <div class="table-row">
                <span>${order.timestampLabel}</span>
                <strong>${order.symbol}</strong>
                <span>${order.side}</span>
                <span>${order.type}</span>
                <span>${order.status}</span>
              </div>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderRiskPanel(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Risk Core</h2>
        <span>VaR, CVaR, exposure</span>
      </div>
      ${renderRiskMeter(state.risk.riskMeter)}
      <div class="stat-grid">
        <article><span>VaR 95</span><strong>${formatCurrency(state.risk.var95)}</strong></article>
        <article><span>CVaR 95</span><strong>${formatCurrency(state.risk.cvar95)}</strong></article>
        <article><span>Gross Exposure</span><strong>${formatCurrency(state.risk.grossExposure)}</strong></article>
        <article><span>Daily Loss Limit</span><strong>${formatCurrency(state.risk.maxDailyLoss)}</strong></article>
      </div>
      <p class="panel-copy">${state.risk.hedgeSuggestion}</p>
      <div class="exposure-list">
        ${state.risk.exposureRows
          .map(
            (row) => `
              <div class="exposure-row">
                <span>${row.assetClass}</span>
                <div class="progress"><span style="width:${Math.max(row.share * 100, 5)}%"></span></div>
                <strong>${formatCurrency(row.value)}</strong>
              </div>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderHeatmaps(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Heatmaps &amp; Flow</h2>
        <span>Sector, liquidity, options</span>
      </div>
      <div class="heatmap-grid">
        ${state.sectorHeatmap
          .map(
            (sector) => `
              <div class="heat-cell" style="${heatCellStyle(sector.changePct, sector.changePct >= 0)}">
                <strong>${sector.label}</strong>
                <span>${formatPct(sector.changePct)}</span>
                <small>Liq ${sector.liquidity}</small>
              </div>
            `
          )
          .join("")}
      </div>
      <div class="heatmap-grid compact">
        ${state.liquidityHeatmap
          .map(
            (cell) => `
              <div class="heat-cell" style="${heatCellStyle(cell.score)}">
                <strong>${cell.label}</strong>
                <span>${cell.score}</span>
              </div>
            `
          )
          .join("")}
      </div>
      <div class="options-flow">
        ${state.optionsFlow
          .map(
            (flow) => `
              <div class="flow-row">
                <strong>${flow.symbol}</strong>
                <span>${flow.bias}</span>
                <small>${flow.premium}${flow.unusual ? " | Unusual" : ""}</small>
              </div>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderCorrelation(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Correlation Matrix</h2>
        <span>Portfolio concentration view</span>
      </div>
      <div class="correlation-grid">
        <div></div>
        ${state.correlationMatrix.labels.map((label) => `<strong>${label}</strong>`).join("")}
        ${state.correlationMatrix.values
          .map(
            (row, rowIndex) => `
              <strong>${state.correlationMatrix.labels[rowIndex]}</strong>
              ${row
                .map(
                  (value) => `
                    <span class="corr-cell" style="${heatCellStyle(value, value >= 0)}">${value.toFixed(2)}</span>
                  `
                )
                .join("")}
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderPerformance(state) {
  const account = state.accounts[state.mode];

  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Performance Engine</h2>
        <span>Backtest, Monte Carlo, drift</span>
      </div>
      <div class="chart-mini">
        ${renderLineChart(account.equityCurve, { width: 420, height: 110, tone: "teal" })}
      </div>
      <div class="stat-grid">
        <article><span>CAGR</span><strong>${state.backtest.cagr.toFixed(1)}%</strong></article>
        <article><span>MC Win Prob</span><strong>${state.backtest.monteCarloWinProb}%</strong></article>
        <article><span>Stress Loss</span><strong>${state.backtest.stressLossPct}%</strong></article>
        <article><span>Drift Status</span><strong>${state.backtest.drift.status}</strong></article>
      </div>
      <p class="panel-copy">${state.backtest.notes}</p>
      <p class="panel-copy subtle">${state.backtest.drift.message}</p>
      <div class="waterfall">
        ${renderWaterfall(state.pnlWaterfall)}
      </div>
    </section>
  `;
}

function renderBehavior(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Behavior Analytics</h2>
        <span>Overtrading, revenge, drift</span>
      </div>
      <div class="behavior-list">
        ${state.behaviorAnalytics
          .map(
            (item) => `
              <article class="behavior-row">
                <strong>${item.label}</strong>
                <span>${item.status}</span>
                <p>${item.message}</p>
              </article>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderLearning(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Learning System</h2>
        <span>Daily reports and versioning hooks</span>
      </div>
      <div class="learning-list">
        ${state.learningReports
          .map(
            (report) => `
              <article class="learning-card">
                <strong>${report.name}</strong>
                <p>${report.note}</p>
                <small>${report.delta}</small>
              </article>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderCommandCenter(state) {
  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Command Center</h2>
        <span>Ops, compliance, security</span>
      </div>
      <div class="status-list">
        ${state.apiStatus
          .map(
            (api) => `
              <div class="status-row">
                <div>
                  <strong>${api.name}</strong>
                  <small>${api.category}</small>
                </div>
                <div>
                  <strong>${api.latencyMs}ms</strong>
                  <small>${api.confidence}% confidence</small>
                </div>
              </div>
            `
          )
          .join("")}
      </div>
      <div class="status-grid">
        <article><span>Encryption</span><strong>${state.securityPosture.encryption}</strong></article>
        <article><span>Vault</span><strong>${state.securityPosture.vault}</strong></article>
        <article><span>RBAC</span><strong>${state.securityPosture.rbac}</strong></article>
        <article><span>DDoS</span><strong>${state.securityPosture.ddos}</strong></article>
        <article><span>KYC</span><strong>${state.securityPosture.kyc}</strong></article>
        <article><span>AML</span><strong>${state.securityPosture.aml}</strong></article>
      </div>
      <div class="audit-feed">
        ${state.auditLog
          .map(
            (item) => `
              <article class="audit-row">
                <strong>${item.event}</strong>
                <p>${item.details}</p>
                <small>${item.timestampLabel}</small>
              </article>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

export function renderApp(root, state) {
  root.innerHTML = `
    <div class="app-shell">
      ${renderHeader(state)}
      <main class="dashboard-grid">
        <aside class="column-left">
          ${renderWatchlist(state)}
          ${renderPortfolioCard(state)}
          ${renderLeaderboard(state)}
        </aside>
        <section class="column-center">
          ${renderHeroStage(state)}
          ${renderConsensus(state)}
          ${renderSignals(state)}
          ${renderAgentCouncil(state)}
        </section>
        <aside class="column-right">
          ${renderOrderTicket(state)}
          ${renderOrderBook(state)}
          ${renderNews(state)}
          ${renderAlerts(state)}
        </aside>
        <section class="bottom-grid">
          ${renderPositions(state)}
          ${renderOrders(state)}
          ${renderRiskPanel(state)}
          ${renderHeatmaps(state)}
          ${renderCorrelation(state)}
          ${renderPerformance(state)}
          ${renderBehavior(state)}
          ${renderLearning(state)}
          ${renderCommandCenter(state)}
        </section>
      </main>
    </div>
  `;
}

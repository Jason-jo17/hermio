# FinTelligence AI — Claude Code Build Prompt

## Context
FinTelligence AI is a production-grade multi-jurisdictional stock research and decision-rehearsal SaaS platform that combines LLM-powered equity research, hypothesis-validated backtesting, multi-agent crowd simulation, and jurisdiction-aware regulatory compliance across US (SEC/FINRA), India (SEBI), and EU (ESMA/MiFID II) regulatory frameworks. The platform serves three primary use cases: (1) individual stock research and buy/sell decision support for retail investors, (2) portfolio-level analysis and compliance-gated reporting for institutional users and SMB asset managers, and (3) product-market fit validation using calibrated multi-agent simulation. The system orchestrates Hermes Agent as the persistent control plane, LangGraph for deterministic research pipelines, vectorbt + NautilusTrader for hypothesis validation and walk-forward backtesting, and MiroFish-style swarm intelligence for crowd-simulation decision rehearsal.

**Target audience:** Retail investors (US/India/EU), registered investment advisors (RIAs), research analysts (RAs), small asset management firms, quantitative researchers, and product teams validating market hypotheses.

**Prior art:** Existing platforms occupy single silos (AlphaSense for document search, Bloomberg Terminal for data + news, Composer for NL-to-backtest, Robinhood Cortex for retail AI chat). No platform combines LLM research → auto-validated backtest → multi-agent crowd simulation → multi-jurisdiction compliance in a single product.

## Technical Stack
- **Frontend Framework:** Next.js 15.1 (App Router, TypeScript 5.6, React 19)
- **Database:** Supabase (PostgreSQL 15 + RLS + Realtime subscriptions)
- **Time-Series DBs:** 
  - QuestDB 8.2.1 (hot tick data, last 7 days, real-time dashboards)
  - ClickHouse 24.12 (warm analytics, 1-24 months, backtest warehouse)
  - TimescaleDB 2.17 (EOD prices, fundamentals, app state)
  - ArcticDB 4.5 (cold historical archive on S3, versioned point-in-time)
- **ORM:** Prisma 6.12
- **Auth:** Supabase Auth (magic link + OAuth2 + JWT)
- **LLM Orchestration:** 
  - Hermes Agent SDK v0.11 (NousResearch)
  - LangGraph 0.2.x (deterministic research graphs)
  - Anthropic SDK 0.30.x (Claude Sonnet 4.6 for research, Haiku for classification)
- **Backtesting:** 
  - vectorbt OSS 0.26 (parameter sweeps)
  - NautilusTrader 1.199 (production-parity event-driven)
  - Riskfolio-Lib 6.3 (portfolio optimization)
- **Multi-Agent Simulation:** 
  - MiroFish fork (github.com/666ghj/MiroFish, AGPL-3.0 fork with commercial exception)
  - TwinMarket-style BDI agents (custom implementation)
  - ABIDES-Markets (J.P. Morgan OSS, LOB simulation)
- **Message Queue:** Upstash Redis + Redpanda (Kafka-compatible, C++ core)
- **Streaming:** Apache Flink 1.20 + RisingWave 2.2 (streaming SQL)
- **Feature Store:** Feast 0.42
- **API Gateway:** Next.js API Routes + tRPC 11
- **UI:** shadcn/ui + Tailwind CSS 4.0 + Framer Motion 12
- **State Management:** Zustand 5.0 + TanStack Query v5
- **Charts:** Recharts 2.14 + D3.js v7 + Plotly.js
- **Financial Data APIs:**
  - Polygon.io Advanced ($199/mo, 15-min delayed for dev, real-time Enterprise for prod)
  - EODHD All-In-One Commercial ($399/mo, global coverage)
  - SEC EDGAR API (free, 10 req/sec)
  - FRED API (free, 120 req/min)
  - Per-user broker OAuth: Zerodha Kite Connect (India), Alpaca (US)
- **Compliance APIs:**
  - SEC EDGAR + eCFR API + FINRA OTC data
  - SEBI XBRL + MCA21 V3 (via Karza/IDfy resellers)
  - ESMA FIRDS + ECB SDMX + FCA FS Register API
  - OFAC SDN + EU Consolidated + UK OFSI sanctions lists
- **Monitoring:** Sentry 8.x (errors) + PostHog 3.x (analytics) + OpenTelemetry
- **Deployment:** 
  - Frontend: Vercel
  - Python Workers: Railway + Modal
  - Databases: Supabase + QuestDB Cloud + ClickHouse Cloud
  - Object Storage: S3 (WORM for audit logs, Glacier for cold archive)

## Directory Structure
```
fintelligence-ai/
├── frontend/                              # Next.js 15 frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   ├── login/
│   │   │   │   │   └── page.tsx          # Magic link + OAuth login
│   │   │   │   └── callback/
│   │   │   │       └── route.ts          # Auth callback handler
│   │   │   ├── (dashboard)/
│   │   │   │   ├── layout.tsx            # Dashboard shell with jurisdiction selector
│   │   │   │   ├── page.tsx              # Dashboard home (recent research, portfolio)
│   │   │   │   ├── research/
│   │   │   │   │   ├── page.tsx          # Research wizard (stock ticker → thesis → backtest → simulation)
│   │   │   │   │   └── [id]/
│   │   │   │   │       ├── page.tsx      # Research report view
│   │   │   │   │       └── results/
│   │   │   │   │           └── page.tsx  # Backtest + simulation results
│   │   │   │   ├── portfolio/
│   │   │   │   │   ├── page.tsx          # Portfolio optimization dashboard
│   │   │   │   │   └── [id]/
│   │   │   │   │       └── page.tsx      # Portfolio detail + risk analysis
│   │   │   │   ├── product-validation/
│   │   │   │   │   ├── page.tsx          # Product hypothesis testing wizard
│   │   │   │   │   └── [id]/
│   │   │   │   │       └── page.tsx      # Validation results + calibration
│   │   │   │   ├── compliance/
│   │   │   │   │   └── page.tsx          # Compliance audit log viewer
│   │   │   │   └── settings/
│   │   │   │       └── page.tsx          # User settings + broker API keys + jurisdiction
│   │   │   ├── api/
│   │   │   │   ├── research/
│   │   │   │   │   ├── create/
│   │   │   │   │   │   └── route.ts      # POST: Create research request
│   │   │   │   │   ├── [id]/
│   │   │   │   │   │   ├── route.ts      # GET: Fetch research report
│   │   │   │   │   │   ├── thesis/
│   │   │   │   │   │   │   └── route.ts  # POST: Generate LLM thesis
│   │   │   │   │   │   ├── backtest/
│   │   │   │   │   │   │   └── route.ts  # POST: Run hypothesis backtest
│   │   │   │   │   │   └── simulate/
│   │   │   │   │   │       └── route.ts  # POST: Trigger crowd simulation
│   │   │   │   │   └── list/
│   │   │   │   │       └── route.ts      # GET: List user's research reports
│   │   │   │   ├── portfolio/
│   │   │   │   │   ├── optimize/
│   │   │   │   │   │   └── route.ts      # POST: Riskfolio-Lib optimization
│   │   │   │   │   └── stress-test/
│   │   │   │   │       └── route.ts      # POST: Multi-agent stress test
│   │   │   │   ├── product/
│   │   │   │   │   ├── validate/
│   │   │   │   │   │   └── route.ts      # POST: Product hypothesis validation
│   │   │   │   │   └── calibrate/
│   │   │   │   │       └── route.ts      # POST: Calibrate synthetic personas
│   │   │   │   ├── compliance/
│   │   │   │   │   ├── check/
│   │   │   │   │   │   └── route.ts      # POST: Run compliance gate
│   │   │   │   │   └── sanctions/
│   │   │   │   │       └── route.ts      # POST: Sanctions screening
│   │   │   │   ├── data/
│   │   │   │   │   ├── ticker-search/
│   │   │   │   │   │   └── route.ts      # GET: Search tickers across exchanges
│   │   │   │   │   ├── price-history/
│   │   │   │   │   │   └── route.ts      # GET: Historical prices (cached)
│   │   │   │   │   └── fundamentals/
│   │   │   │   │       └── route.ts      # GET: Company fundamentals (SEC/MCA21/XBRL)
│   │   │   │   └── webhook/
│   │   │   │       ├── mirofish/
│   │   │   │       │   └── route.ts      # POST: MiroFish simulation completion
│   │   │   │       └── backtest/
│   │   │   │           └── route.ts      # POST: Backtest job completion
│   │   │   ├── layout.tsx                # Root layout (providers, fonts, analytics)
│   │   │   ├── page.tsx                  # Landing page
│   │   │   └── globals.css               # Tailwind + custom CSS
│   │   ├── components/
│   │   │   ├── ui/                       # shadcn/ui components
│   │   │   ├── research/
│   │   │   │   ├── ResearchWizard.tsx    # Multi-step research wizard
│   │   │   │   ├── ThesisDisplay.tsx     # LLM thesis with citations
│   │   │   │   ├── BacktestResults.tsx   # Sharpe, DSR, equity curve, trades table
│   │   │   │   └── SimulationDashboard.tsx # Multi-agent simulation visualizations
│   │   │   ├── portfolio/
│   │   │   │   ├── OptimizationChart.tsx # Efficient frontier plot
│   │   │   │   └── RiskMetrics.tsx       # VaR, CVaR, drawdown
│   │   │   ├── product/
│   │   │   │   ├── PersonaGrid.tsx       # Display generated personas
│   │   │   │   ├── PriceSensitivityCurve.tsx # Van Westendorp PSM
│   │   │   │   └── CalibrationReport.tsx # Subgroup-fidelity diagnostics
│   │   │   ├── charts/
│   │   │   │   ├── EquityCurve.tsx       # Recharts equity curve
│   │   │   │   ├── SentimentTimeline.tsx # Multi-agent sentiment over rounds
│   │   │   │   ├── CoalitionNetwork.tsx  # D3 force-directed graph
│   │   │   │   └── PriceReactionHeatmap.tsx # Plotly heatmap
│   │   │   ├── compliance/
│   │   │   │   ├── ComplianceGate.tsx    # Jurisdiction-aware warning/block UI
│   │   │   │   └── AuditTrail.tsx        # Immutable log viewer
│   │   │   └── shared/
│   │   │       ├── Nav.tsx               # Top navigation
│   │   │       ├── Footer.tsx
│   │   │       └── JurisdictionSelector.tsx # US/India/EU switcher
│   │   ├── lib/
│   │   │   ├── hermes/
│   │   │   │   ├── agent.ts              # Hermes Agent SDK wrapper
│   │   │   │   └── skills.ts             # Hermes skills registry
│   │   │   ├── langgraph/
│   │   │   │   ├── research-graph.ts     # Retriever → Analyst → Critic → JSON
│   │   │   │   └── product-graph.ts      # PRD → Personas → Elicitation → Calibration
│   │   │   ├── backtest/
│   │   │   │   ├── vectorbt-runner.ts    # vectorbt parameter sweep
│   │   │   │   ├── nautilus-runner.ts    # NautilusTrader event-driven
│   │   │   │   └── hypothesis-validator.ts # DSR, FDR correction, CPCV
│   │   │   ├── simulation/
│   │   │   │   ├── mirofish-client.ts    # MiroFish API client
│   │   │   │   ├── twinmarket-agents.ts  # BDI trader agents
│   │   │   │   └── abides-wrapper.ts     # ABIDES LOB execution
│   │   │   ├── compliance/
│   │   │   │   ├── rule-engine.ts        # Jurisdiction-aware rule loader
│   │   │   │   ├── us-rules.ts           # SEC IA Marketing Rule, FINRA 2210
│   │   │   │   ├── india-rules.ts        # SEBI IA/RA Regs, PMLA
│   │   │   │   ├── eu-rules.ts           # MiFID II, ESMA MAR, GDPR, SFDR
│   │   │   │   └── sanctions.ts          # OFAC + EU + UK + UN + India MHA
│   │   │   ├── data/
│   │   │   │   ├── polygon-client.ts     # Polygon.io REST + WebSocket
│   │   │   │   ├── eodhd-client.ts       # EODHD API wrapper
│   │   │   │   ├── sec-edgar.ts          # SEC EDGAR API + edgartools
│   │   │   │   ├── fred.ts               # FRED API wrapper
│   │   │   │   └── broker-oauth.ts       # Zerodha/Alpaca OAuth flow
│   │   │   ├── db/
│   │   │   │   ├── supabase.ts           # Supabase client (server + browser)
│   │   │   │   ├── questdb.ts            # QuestDB hot tick storage
│   │   │   │   ├── clickhouse.ts         # ClickHouse backtest warehouse
│   │   │   │   └── timescale.ts          # TimescaleDB EOD + fundamentals
│   │   │   ├── cache/
│   │   │   │   ├── redis.ts              # Upstash Redis for prompt caching
│   │   │   │   └── semantic-cache.ts     # GPTCache for LLM dedupe
│   │   │   └── utils/
│   │   │       ├── logger.ts             # Structured logging
│   │   │       └── errors.ts             # Custom error classes
│   │   ├── hooks/
│   │   │   ├── useResearch.ts            # React Query hooks for research
│   │   │   ├── useBacktest.ts            # Real-time backtest progress
│   │   │   ├── useSimulation.ts          # Real-time simulation status
│   │   │   └── useCompliance.ts          # Compliance check hooks
│   │   ├── store/
│   │   │   ├── research.ts               # Zustand store for research wizard state
│   │   │   └── portfolio.ts              # Zustand store for portfolio state
│   │   └── types/
│   │       ├── research.ts               # Research, Thesis, Backtest types
│   │       ├── simulation.ts             # Agent, Persona, Simulation types
│   │       ├── compliance.ts             # Rule, RuleResult, AuditLog types
│   │       └── market-data.ts            # Ticker, OHLCV, Fundamental types
│   ├── prisma/
│   │   ├── schema.prisma                 # Full database schema
│   │   └── seed.ts                       # Seed data (example tickers, jurisdictions)
│   ├── public/
│   │   ├── og-image.png
│   │   └── demo.mp4
│   ├── .env.example
│   ├── .env.local
│   ├── next.config.js
│   ├── tailwind.config.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── README.md
├── python-workers/                        # Python microservices
│   ├── backtest-worker/
│   │   ├── main.py                       # FastAPI worker for vectorbt/Nautilus
│   │   ├── vectorbt_runner.py            # vectorbt grid search
│   │   ├── nautilus_runner.py            # NautilusTrader event-driven
│   │   ├── hypothesis_validator.py       # DSR, FDR, CPCV
│   │   └── requirements.txt
│   ├── mirofish-worker/
│   │   ├── main.py                       # FastAPI worker for MiroFish
│   │   ├── mirofish_runner.py            # MiroFish subprocess executor
│   │   ├── persona_generator.py          # LLM persona generation
│   │   ├── calibration.py                # Park 2024-style calibration
│   │   └── requirements.txt
│   ├── compliance-worker/
│   │   ├── main.py                       # FastAPI compliance checker
│   │   ├── rule_loader.py                # Load jurisdiction rule packs
│   │   ├── llm_checker.py                # LLM-powered rule checking
│   │   ├── sanctions_scanner.py          # OFAC + EU + UK + UN + India fuzzy match
│   │   └── requirements.txt
│   ├── data-ingestion/
│   │   ├── polygon_streamer.py           # Polygon WebSocket → QuestDB
│   │   ├── sec_scraper.py                # SEC EDGAR → ClickHouse
│   │   ├── broker_oauth.py               # Zerodha/Alpaca OAuth → TimescaleDB
│   │   └── requirements.txt
│   └── Dockerfile                        # Multi-stage Python worker image
└── infrastructure/                        # Terraform + deployment configs
    ├── terraform/
    │   ├── main.tf                       # Supabase + Vercel + Railway + Modal
    │   ├── questdb.tf
    │   ├── clickhouse.tf
    │   └── s3-worm.tf                    # S3 WORM bucket for audit logs
    └── docker-compose.yml                # Local dev environment
```

## Database Schema (Prisma)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id                    String      @id @default(cuid())
  email                 String      @unique
  name                  String?
  avatar_url            String?
  jurisdiction          String      @default("US") // 'US', 'India', 'EU'
  compliance_tier       String      @default("retail") // 'retail', 'ria', 'ia', 'mifid'
  
  // Broker API keys (encrypted)
  broker_keys_encrypted Json?       // { zerodha_api_key, alpaca_api_key }
  
  // Subscription
  subscription_tier     String      @default("free") // 'free', 'pro', 'enterprise'
  subscription_valid_until DateTime?
  
  created_at            DateTime    @default(now())
  updated_at            DateTime    @updatedAt
  
  research_reports      ResearchReport[]
  portfolios            Portfolio[]
  product_validations   ProductValidation[]
  compliance_logs       ComplianceLog[]
  
  @@map("users")
}

model ResearchReport {
  id                    String      @id @default(cuid())
  user_id               String
  user                  User        @relation(fields: [user_id], references: [id], onDelete: Cascade)
  
  // Input
  ticker                String      // 'AAPL', 'RELIANCE.NS', 'VOW3.DE'
  exchange              String      // 'NASDAQ', 'NSE', 'XETRA'
  jurisdiction          String      // 'US', 'India', 'EU'
  research_question     String      @db.Text // User's original question
  
  // LLM Thesis Generation
  thesis_status         String      @default("pending") // 'pending', 'generating', 'generated', 'failed'
  thesis_text           String?     @db.Text
  thesis_json           Json?       // Structured hypothesis spec
  thesis_llm_model      String?     // 'claude-sonnet-4-6'
  thesis_prompt_hash    String?     // SHA256 of system + user prompt
  thesis_token_count    Int?
  thesis_cost_usd       Float?
  
  // Backtest
  backtest_status       String      @default("pending") // 'pending', 'running', 'completed', 'failed'
  backtest_engine       String?     // 'vectorbt', 'nautilus'
  backtest_spec_json    Json?       // { universe, signals, weights, rebalance, risk_limits }
  backtest_results_json Json?       // { sharpe, dsr, equity_curve, trades, monte_carlo }
  backtest_duration_sec Int?
  
  // Multi-Agent Simulation
  simulation_status     String      @default("pending") // 'pending', 'running', 'completed', 'failed'
  simulation_type       String?     // 'mirofish', 'twinmarket', 'abides'
  simulation_agents_n   Int?        @default(1000)
  simulation_rounds_n   Int?        @default(30)
  simulation_results_json Json?     // { coalitions, sentiment_timeline, emergent_themes }
  simulation_cost_usd   Float?
  
  // Compliance Gate
  compliance_status     String      @default("pending") // 'pending', 'passed', 'warned', 'blocked'
  compliance_warnings   Json?       // [ { rule_id, message, severity } ]
  compliance_blocked_reasons Json?
  
  // Metadata
  created_at            DateTime    @default(now())
  updated_at            DateTime    @updatedAt
  completed_at          DateTime?
  
  @@index([user_id, created_at])
  @@index([ticker, exchange])
  @@map("research_reports")
}

model Portfolio {
  id                    String      @id @default(cuid())
  user_id               String
  user                  User        @relation(fields: [user_id], references: [id], onDelete: Cascade)
  
  name                  String
  jurisdiction          String
  tickers_json          Json        // [ { ticker, weight, exchange } ]
  
  // Optimization
  optimization_status   String      @default("pending")
  optimization_method   String?     // 'mean_variance', 'risk_parity', 'black_litterman', 'nco'
  optimization_constraints Json?
  optimization_results_json Json?   // { weights, sharpe, vol, efficient_frontier }
  
  // Stress Test
  stress_test_status    String      @default("pending")
  stress_test_scenarios Json?       // [ { name, shocks } ]
  stress_test_results_json Json?
  
  created_at            DateTime    @default(now())
  updated_at            DateTime    @updatedAt
  
  @@index([user_id, created_at])
  @@map("portfolios")
}

model ProductValidation {
  id                    String      @id @default(cuid())
  user_id               String
  user                  User        @relation(fields: [user_id], references: [id], onDelete: Cascade)
  
  product_name          String
  prd_text              String      @db.Text
  hypothesis            String      @db.Text
  
  // Persona Generation
  personas_status       String      @default("pending")
  personas_json         Json?       // [ { name, bio, demographics, price_sensitivity } ]
  personas_calibrated   Boolean     @default(false)
  
  // Elicitation
  elicitation_method    String?     // 'van_westendorp', 'gabor_granger', 'conjoint'
  elicitation_results_json Json?
  
  // Simulation
  simulation_status     String      @default("pending")
  simulation_agents_n   Int?        @default(5000)
  simulation_results_json Json?
  
  // Calibration
  calibration_status    String      @default("pending")
  calibration_human_n   Int?        // Real human sample size
  calibration_fidelity_json Json?   // Subgroup-fidelity diagnostics
  
  created_at            DateTime    @default(now())
  updated_at            DateTime    @updatedAt
  
  @@index([user_id, created_at])
  @@map("product_validations")
}

model ComplianceLog {
  id                    String      @id @default(cuid())
  user_id               String
  user                  User        @relation(fields: [user_id], references: [id], onDelete: Cascade)
  
  resource_type         String      // 'research_report', 'portfolio', 'product_validation'
  resource_id           String
  
  jurisdiction          String
  rule_pack_version     String
  
  // Checks
  checks_json           Json        // [ { rule_id, passed, warnings, errors } ]
  
  // Sanctions Screening
  sanctions_screened    Boolean     @default(false)
  sanctions_hits_json   Json?       // [ { list, entity, score } ]
  
  // Audit Trail
  llm_model_version     String?
  prompt_hash           String?
  code_hash             String?     // Git SHA of code version
  dataset_hash          String?     // Hash of data inputs
  
  created_at            DateTime    @default(now())
  
  @@index([user_id, created_at])
  @@index([resource_type, resource_id])
  @@map("compliance_logs")
}

model Ticker {
  id                    String      @id @default(cuid())
  symbol                String
  name                  String
  exchange              String
  country               String
  sector                String?
  industry              String?
  
  // Identifiers
  isin                  String?
  cusip                 String?
  figi                  String?
  lei                   String?
  
  created_at            DateTime    @default(now())
  updated_at            DateTime    @updatedAt
  
  @@unique([symbol, exchange])
  @@index([country])
  @@map("tickers")
}

model BacktestJob {
  id                    String      @id @default(cuid())
  research_report_id    String      @unique
  
  status                String      @default("pending") // 'pending', 'running', 'completed', 'failed'
  engine                String      // 'vectorbt', 'nautilus'
  spec_json             Json
  
  started_at            DateTime?
  completed_at          DateTime?
  duration_seconds      Int?
  
  results_s3_path       String?     // Path to full results in S3
  error_message         String?     @db.Text
  
  @@index([status])
  @@map("backtest_jobs")
}

model SimulationJob {
  id                    String      @id @default(cuid())
  research_report_id    String?
  product_validation_id String?
  
  status                String      @default("pending")
  type                  String      // 'mirofish', 'twinmarket', 'park_calibration'
  
  agents_n              Int
  rounds_n              Int
  
  current_round         Int         @default(0)
  current_agents        Int         @default(0)
  
  started_at            DateTime?
  completed_at          DateTime?
  duration_seconds      Int?
  
  results_s3_path       String?
  error_message         String?     @db.Text
  
  @@index([status])
  @@map("simulation_jobs")
}
```

**Supabase RLS Policies:**
```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_validations ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickers ENABLE ROW LEVEL SECURITY;
ALTER TABLE backtest_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulation_jobs ENABLE ROW LEVEL SECURITY;

-- Users can only read their own data
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (auth.uid()::text = id);

-- Research reports
CREATE POLICY "Users can view own research" ON research_reports
  FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can create research" ON research_reports
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own research" ON research_reports
  FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete own research" ON research_reports
  FOR DELETE USING (auth.uid()::text = user_id);

-- Similar policies for portfolios, product_validations, compliance_logs

-- Tickers are public read
CREATE POLICY "Anyone can view tickers" ON tickers
  FOR SELECT USING (true);

-- Jobs are read-only for users, updated via service role
CREATE POLICY "Users can view own jobs" ON backtest_jobs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM research_reports
      WHERE research_reports.id = backtest_jobs.research_report_id
      AND research_reports.user_id = auth.uid()::text
    )
  );

CREATE POLICY "Users can view own simulations" ON simulation_jobs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM research_reports
      WHERE research_reports.id = simulation_jobs.research_report_id
      AND research_reports.user_id = auth.uid()::text
    )
  );
```

## API Routes

### POST /api/research/create
**Purpose:** Create a new research request and trigger the full pipeline.

**Input:**
```typescript
{
  ticker: string,              // 'AAPL', 'RELIANCE.NS', 'VOW3.DE'
  exchange: string,            // 'NASDAQ', 'NSE', 'XETRA'
  jurisdiction: 'US' | 'India' | 'EU',
  research_question: string,   // 'Should I buy this stock?'
  backtest_config?: {
    engine: 'vectorbt' | 'nautilus',
    start_date: string,
    end_date: string,
    initial_capital: number
  },
  simulation_config?: {
    type: 'mirofish' | 'twinmarket',
    agents_n: number,
    rounds_n: number
  }
}
```

**Logic:**
1. Validate input with Zod
2. Check auth (`req.auth.userId`)
3. Create `ResearchReport` with status `'pending'`
4. Enqueue LangGraph research job to Redis
5. Return `research_report_id`

**Output:**
```typescript
{
  research_report_id: string,
  status: 'pending'
}
```

**Error Handling:**
- 401 if not authenticated
- 400 if invalid ticker/exchange
- 429 if rate limit exceeded (based on subscription tier)
- 500 if database insert fails

---

### POST /api/research/[id]/thesis
**Purpose:** Generate LLM thesis using LangGraph research pipeline.

**Input:**
```typescript
{
  research_report_id: string
}
```

**Logic (`lib/langgraph/research-graph.ts`):**
1. Fetch research report from database
2. Initialize LangGraph with Hermes Agent control plane
3. Execute research graph:
   - **Retriever Node:** Fetch SEC EDGAR 10-Q/10-K, Form 4, 13F, earnings transcripts (Polygon), news (EODHD), macro context (FRED)
   - **Data-CoT Node:** Extract key metrics (revenue, EPS, margins, debt, insider trades, institutional ownership)
   - **Concept-CoT Node:** Identify investment concepts (value, growth, momentum, quality, risk-on/off)
   - **Critic Node:** Challenge assumptions, identify risks, propose alternative theses
   - **Thesis-CoT Node:** Synthesize final investment thesis with timeframe, entry/exit, risk management
   - **JSON Spec Node:** Convert thesis to structured backtest spec via function calling
4. Validate JSON spec with Zod
5. Store thesis text + JSON spec + metadata (model version, token count, cost)
6. Update research report status to `'generated'`

**System Prompt Template (`lib/langgraph/prompts.ts`):**
```
You are a professional equity research analyst. Your jurisdiction is {jurisdiction}. You must comply with {jurisdiction_compliance_rules}.

Given the following data:
{sec_filings_summary}
{earnings_transcript_summary}
{news_summary}
{macro_context}

Generate a structured investment thesis for {ticker} on {exchange}.

Your thesis must include:
1. Investment summary (2-3 sentences)
2. Key catalysts (3-5 bullet points)
3. Risks (3-5 bullet points)
4. Valuation assessment (compare to sector, historical multiples)
5. Recommended action: BUY / HOLD / SELL
6. Price target (if applicable)
7. Timeframe (short-term <3mo, medium-term 3-12mo, long-term >12mo)

Return ONLY valid JSON with this schema:
{
  "summary": "string",
  "catalysts": ["string"],
  "risks": ["string"],
  "valuation": "string",
  "action": "BUY" | "HOLD" | "SELL",
  "price_target": number | null,
  "timeframe": "short" | "medium" | "long",
  "backtest_spec": {
    "universe": ["{ticker}"],
    "signals": { "entry": "string", "exit": "string" },
    "weights": { "equal" | "market_cap" | "risk_parity" },
    "rebalance": "monthly" | "quarterly",
    "risk_limits": { "max_position": 0.2, "stop_loss": 0.1 }
  }
}
```

**Output:**
```typescript
{
  thesis_text: string,
  thesis_json: ThesisJSON,
  llm_model: string,
  token_count: number,
  cost_usd: number
}
```

---

### POST /api/research/[id]/backtest
**Purpose:** Run hypothesis-validated backtest via Python worker.

**Input:**
```typescript
{
  research_report_id: string
}
```

**Logic:**
1. Fetch research report + thesis JSON spec
2. Enqueue backtest job to Redis with spec
3. Python backtest worker picks up job:
   - If `engine === 'vectorbt'`: Run parameter sweep with DSR calculation
   - If `engine === 'nautilus'`: Run event-driven walk-forward with CPCV
   - Calculate metrics: Sharpe, DSR (adjusted for trial count), alpha, beta, CVaR, max drawdown, win rate
   - Run Monte Carlo (1000 paths) to estimate distribution of outcomes
   - Apply FDR correction (Benjamini-Hochberg) if multiple strategies tested
4. Store results in ClickHouse + summary in Supabase
5. Webhook callback to `/api/webhook/backtest` updates research report

**Python Worker Implementation (`python-workers/backtest-worker/vectorbt_runner.py`):**
```python
import vectorbt as vbt
import pandas as pd
from hypothesis_validator import calculate_dsr, apply_fdr_correction, cpcv_split

def run_vectorbt_backtest(spec, trial_count_session, trial_count_platform):
    # Load data from ArcticDB
    data = load_from_arctic(spec['universe'], spec['start_date'], spec['end_date'])
    
    # Generate signals based on spec
    entries, exits = generate_signals(data, spec['signals'])
    
    # Run backtest
    portfolio = vbt.Portfolio.from_signals(
        data['close'],
        entries,
        exits,
        init_cash=spec['initial_capital'],
        fees=0.001,  # 10 bps
        slippage=0.0005  # 5 bps
    )
    
    # Calculate metrics
    sharpe = portfolio.sharpe_ratio()
    returns = portfolio.returns()
    
    # Deflated Sharpe Ratio (adjusted for trials + skewness + kurtosis)
    dsr = calculate_dsr(
        returns,
        n_trials=trial_count_session + trial_count_platform,
        skewness=returns.skew(),
        kurtosis=returns.kurtosis()
    )
    
    # Monte Carlo
    mc_results = run_monte_carlo(portfolio, n_paths=1000)
    
    # CPCV for robustness
    cpcv_scores = cpcv_split(data, entries, exits, n_splits=10, embargo_pct=0.01)
    
    return {
        'sharpe': sharpe,
        'dsr': dsr,
        'alpha': portfolio.alpha(),
        'beta': portfolio.beta(),
        'cvar': portfolio.cvar(cutoff=0.05),
        'max_drawdown': portfolio.max_drawdown(),
        'total_return': portfolio.total_return(),
        'win_rate': (portfolio.trades.pnl > 0).mean(),
        'equity_curve': portfolio.value().to_dict(),
        'trades': portfolio.trades.records_readable.to_dict(),
        'monte_carlo': mc_results,
        'cpcv_scores': cpcv_scores
    }
```

**Output (via webhook):**
```typescript
{
  backtest_results: {
    sharpe: number,
    dsr: number,
    alpha: number,
    beta: number,
    cvar: number,
    max_drawdown: number,
    total_return: number,
    win_rate: number,
    equity_curve: { [date: string]: number },
    trades: Array<{ entry_date, exit_date, pnl, return }>,
    monte_carlo: { percentiles: { p5, p50, p95 } },
    cpcv_scores: number[]
  },
  duration_seconds: number
}
```

---

### POST /api/research/[id]/simulate
**Purpose:** Trigger multi-agent crowd simulation via MiroFish worker.

**Input:**
```typescript
{
  research_report_id: string
}
```

**Logic:**
1. Fetch research report + thesis + backtest results
2. Generate decision context document (thesis + news + price action)
3. Enqueue simulation job to Redis
4. Python MiroFish worker:
   - Generate personas using Hermes 4 405B (RefusalBench 57.1 for low-refusal)
   - Initialize MiroFish OASIS framework with dual-platform (Twitter + Reddit)
   - Run 30 rounds of agent interactions
   - ReportAgent synthesizes coalitions, sentiment shifts, emergent narratives
5. Webhook callback updates research report

**Python Worker (`python-workers/mirofish-worker/mirofish_runner.py`):**
```python
from mirofish import GraphRAG, OASISFramework, ReportAgent
from persona_generator import generate_hermes_personas

async def run_mirofish_simulation(thesis_text, news_context, n_agents=1000, n_rounds=30):
    # GraphRAG entity extraction
    entities = GraphRAG.extract_entities(thesis_text + news_context)
    
    # Generate personas with Hermes 4 405B
    personas = await generate_hermes_personas(
        context=thesis_text,
        n_personas=n_agents,
        stance_distribution={
            'bulls': 0.30,
            'skeptics': 0.40,
            'neutrals': 0.20,
            'bears': 0.10
        },
        model='hermes-4-405b',
        temperature=0.7
    )
    
    # Initialize OASIS
    oasis = OASISFramework(
        personas=personas,
        platforms=['twitter', 'reddit'],
        platform_weights={'twitter': 0.6, 'reddit': 0.4}
    )
    
    # Run simulation
    results = await oasis.run(n_rounds=n_rounds)
    
    # ReportAgent synthesis
    report = ReportAgent.synthesize(
        results=results,
        identify_coalitions=True,
        sentiment_timeline=True,
        emergent_themes=True
    )
    
    return {
        'coalitions': report.coalitions,
        'sentiment_timeline': report.sentiment_timeline,
        'emergent_themes': report.emergent_themes,
        'report_summary': report.summary
    }
```

**Output (via webhook):**
```typescript
{
  simulation_results: {
    coalitions: Array<{
      id: string,
      agents: string[],
      sentiment: number,
      narrative: string
    }>,
    sentiment_timeline: Array<{
      round: number,
      positive: number,
      neutral: number,
      negative: number
    }>,
    emergent_themes: Array<{
      theme: string,
      frequency: number
    }>,
    report_summary: string
  },
  cost_usd: number
}
```

---

### POST /api/compliance/check
**Purpose:** Run jurisdiction-aware compliance gate.

**Input:**
```typescript
{
  resource_type: 'research_report' | 'portfolio',
  resource_id: string,
  jurisdiction: 'US' | 'India' | 'EU'
}
```

**Logic (`lib/compliance/rule-engine.ts`):**
1. Load jurisdiction-specific rule pack
2. Fetch resource data (thesis text, recommendations, disclosures)
3. Run LLM rule checker with compliance-specific system prompt
4. Run deterministic regex/policy-DSL fallback checks
5. Run sanctions screening (OFAC + EU + UK + UN + India MHA)
6. Aggregate results: PASSED / WARNED / BLOCKED
7. Store in ComplianceLog with immutable audit trail

**US Rule Pack Example (`lib/compliance/us-rules.ts`):**
```typescript
export const US_RULES = {
  sec_ia_marketing_rule: {
    id: 'SEC-IA-MARKETING',
    description: 'SEC Investment Adviser Marketing Rule 206(4)-1',
    checks: [
      {
        id: 'no-false-misleading',
        regex: /guaranteed|risk-free|no-loss/i,
        severity: 'error',
        message: 'Material fact must not be false or misleading (Rule 206(4)-1(a)(1))'
      },
      {
        id: 'performance-disclosure',
        llm_check: true,
        prompt: 'Does this content include performance results? If yes, verify: (1) Gross and net returns disclosed, (2) Calculation methodology disclosed, (3) Material market/economic conditions disclosed',
        severity: 'error'
      }
    ]
  },
  finra_2210: {
    id: 'FINRA-2210',
    description: 'FINRA Rule 2210 Communications with the Public',
    checks: [
      {
        id: 'balanced-communication',
        llm_check: true,
        prompt: 'Does this provide a sound basis for evaluation? Are risks disclosed alongside benefits?',
        severity: 'warning'
      }
    ]
  },
  pdt_monitoring: {
    id: 'PDT-MONITORING',
    description: 'Pattern Day Trader monitoring (pre-June 2026: $25k min; post: intraday margin)',
    checks: [
      {
        id: 'account-balance-check',
        logic: (user) => {
          const effectiveDate = new Date('2026-06-04');
          const now = new Date();
          if (now < effectiveDate) {
            return user.account_balance >= 25000 || user.day_trades_count < 4;
          } else {
            // Post-June 2026: intraday margin requirements
            return user.has_intraday_margin || user.day_trades_leverage === 0;
          }
        },
        severity: 'error',
        message: 'Pattern Day Trader rule violation'
      }
    ]
  }
};
```

**India Rule Pack Example (`lib/compliance/india-rules.ts`):**
```typescript
export const INDIA_RULES = {
  sebi_ra_reg_24_7: {
    id: 'SEBI-RA-24(7)',
    description: 'SEBI Research Analyst Regulation 24(7) - AI Use Disclosure',
    checks: [
      {
        id: 'ai-disclosure',
        llm_check: true,
        prompt: 'Does this research report disclose that AI tools were used in generating recommendations? Per SEBI Reg 19(vii), AI use must be disclosed to clients.',
        severity: 'error',
        message: 'Must disclose AI tool usage per SEBI RA Reg 19(vii)'
      },
      {
        id: 'price-target-basis',
        llm_check: true,
        prompt: 'If a price target is provided, is the valuation methodology disclosed?',
        severity: 'error'
      }
    ]
  },
  sebi_ia_net_worth: {
    id: 'SEBI-IA-NETWORTH',
    description: 'SEBI IA net worth requirement (₹50 lakh body corporate)',
    checks: [
      {
        id: 'net-worth-check',
        logic: (platform) => platform.sebi_ia_registered && platform.net_worth_inr >= 5000000,
        severity: 'error',
        message: 'Platform must maintain ₹50 lakh net worth if SEBI IA registered'
      }
    ]
  },
  pmla_reporting: {
    id: 'PMLA-FIU-IND',
    description: 'Prevention of Money Laundering Act reporting to FIU-IND',
    checks: [
      {
        id: 'suspicious-transaction',
        llm_check: true,
        prompt: 'Does this transaction pattern suggest suspicious activity requiring FIU-IND reporting?',
        severity: 'warning'
      }
    ]
  }
};
```

**Output:**
```typescript
{
  compliance_status: 'passed' | 'warned' | 'blocked',
  warnings: Array<{
    rule_id: string,
    message: string,
    severity: 'warning' | 'error'
  }>,
  blocked_reasons: Array<{
    rule_id: string,
    message: string
  }>,
  sanctions_hits: Array<{
    list: 'OFAC' | 'EU' | 'UK' | 'UN' | 'India',
    entity: string,
    score: number
  }>,
  audit_log_id: string
}
```

---

## Critical Implementation Notes

**1. Start with US-only MVP**
- Build the full pipeline (LangGraph → vectorbt → MiroFish → compliance) for US jurisdiction first
- Use SEC EDGAR + Polygon Starter + FRED (all free/cheap)
- SEC Internet Adviser Exemption path (no $100M AUM requirement)
- Complete this before adding India/EU

**2. India expansion requires SEBI RA registration**
- Budget 6-9 months for SEBI RA registration
- ₹5 lakh application fee + ₹25 lakh net worth for body corporate
- Mandatory NISM Series-XV certification
- Per-user Zerodha/Upstax OAuth (cannot pool API keys)

**3. EU expansion requires MiFID II authorization**
- 12-18 months for MiFID II authorization in one member state
- Luxembourg/Ireland/Netherlands favored for English ops
- DPIA mandatory under GDPR Art. 35
- Data segmentation: deletable PII vs 5-year MiFID II transaction records

**4. MiroFish is research-grade, not production-validated**
- No published out-of-sample prediction validation exists
- Frame as "decision rehearsal" with explicit pre-calibration labeling
- Always pair high-stakes decisions with 50-200 real-human validation sample
- Report subgroup-fidelity diagnostics per arXiv:2602.18462

**5. Cost optimization is mandatory**
- Anthropic prompt caching (70-90% savings on system prompts)
- Open-weight bulk (Llama-4, DeepSeek-R1) for nightly screening/sentiment
- Semantic caching (GPTCache/Helicone) for 31% dedupe rate
- Batch APIs (50% discount) for non-real-time jobs

**6. Immutable audit trail is non-negotiable**
- Every LLM call: model version, prompt hash, token count, cost
- Every backtest: code hash (git SHA), dataset hash, spec JSON
- Every compliance check: rule pack version, LLM model, timestamp
- Store in S3 WORM buckets for SOC2/MiFID compliance

**Ship criteria:** One successful end-to-end research report (US equity, LangGraph thesis → vectorbt backtest → MiroFish simulation → SEC compliance gate → PDF report with full audit trail) running in production with <5 min total duration and <$2 cost per report.

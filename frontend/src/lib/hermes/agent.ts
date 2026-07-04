import { generateText, Output } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { z } from 'zod';
import yahooFinance from 'yahoo-finance2';

const thesisSchema = z.object({
  summary: z.string(),
  catalysts: z.array(z.string()),
  risks: z.array(z.string()),
  valuation: z.string(),
  action: z.enum(["BUY", "HOLD", "SELL"]),
  price_target: z.number().nullable(),
  timeframe: z.enum(["short", "medium", "long"]),
  backtest_spec: z.object({
    universe: z.array(z.string()),
    signals: z.object({
      entry: z.string(),
      exit: z.string(),
    }),
    weights: z.enum(["equal", "market_cap", "risk_parity"]),
    rebalance: z.enum(["monthly", "quarterly"]),
    risk_limits: z.object({
      max_position: z.number(),
      stop_loss: z.number(),
    }),
  }),
});

export class HermesAgent {
  private model: any;

  constructor(apiKey: string) {
    // Note: In production, use Vercel AI Gateway for better resilience
    this.model = anthropic('claude-3-5-sonnet-latest'); 
  }

  async runTask(task: string, context: any) {
    const result = await generateText({
      model: this.model,
      prompt: `Task: ${task}\nContext: ${JSON.stringify(context)}`,
    });

    return {
      status: "success",
      output: result.text,
    };
  }

  async generateThesis(ticker: string, question: string) {
    let marketContext = "Market data unavailable.";
    try {
      const quote = (await yahooFinance.quote(ticker)) as any;
      marketContext = `Current Price: $${quote.regularMarketPrice}
52 Week High: $${quote.fiftyTwoWeekHigh}
52 Week Low: $${quote.fiftyTwoWeekLow}
Market Cap: $${quote.marketCap}
Trailing PE: ${quote.trailingPE || 'N/A'}
Forward PE: ${quote.forwardPE || 'N/A'}`;
    } catch (e) {
      console.error(`Failed to fetch market data for ${ticker}:`, e);
    }

    const result = await generateText({
      model: this.model,
      output: Output.object({ schema: thesisSchema }),
      system: `You are Hermes, a professional equity research agent for the FinTelligence AI platform. 
      Your task is to analyze the provided stock ticker and question, and generate a structured investment thesis. 
      You must provide a clear recommendation (BUY/HOLD/SELL) and a corresponding backtest specification for hypothesis validation.`,
      prompt: `Generate a research thesis for ticker: ${ticker}. 
      
      MARKET CONTEXT:
      ${marketContext}

      Specific Question: ${question}`,
    });

    return result.value;
  }
}

export const hermes = new HermesAgent(process.env.HERMES_API_KEY || "");

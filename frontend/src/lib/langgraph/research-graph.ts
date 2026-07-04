// lib/langgraph/research-graph.ts
// Retriever -> Analyst -> Critic -> JSON

import { generateText, Output } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { z } from 'zod';
import { fetchMarketData, fetchNews, fetchSecFilings, fetchMacro } from '../hermes/retriever';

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

export interface ResearchNode {
  name: string;
  execute: (input: any) => Promise<any>;
}

export class ResearchGraph {
  private nodes: ResearchNode[] = [];

  addNode(node: ResearchNode) {
    this.nodes.push(node);
  }

  async run(input: any) {
    let currentInput = input;
    for (const node of this.nodes) {
      console.log(`Executing node: ${node.name}`);
      currentInput = await node.execute(currentInput);
    }
    return currentInput;
  }
}

export const createResearchGraph = () => {
  const graph = new ResearchGraph();
  const model = anthropic('claude-3-5-sonnet-latest');

  graph.addNode({
    name: "Retriever",
    execute: async (input) => {
      try {
        const [marketData, newsData, secData, macroData] = await Promise.all([
          fetchMarketData(input.ticker),
          fetchNews(input.ticker),
          fetchSecFilings(input.ticker),
          fetchMacro()
        ]);

        const fullContext = `MARKET DATA:\n${marketData}\n\nSEC FILINGS:\n${secData}\n\nNEWS:\n${newsData}\n\nMACRO:\n${macroData}`;
        return { ...input, marketContext: fullContext };
      } catch (e) {
        console.error(`Failed to execute retriever for ${input.ticker}:`, e);
        return { ...input, marketContext: "Data fetch failed." };
      }
    }
  });

  graph.addNode({
    name: "Analyst",
    execute: async (input) => {
      const response = await generateText({
        model,
        system: "You are a senior equity analyst. Given the stock and user question, generate a concise investment thesis summary (2-3 sentences) and 3-5 key catalysts for a bullish/bearish recommendation.",
        prompt: `Ticker: ${input.ticker}\nQuestion: ${input.research_question}\nMarket context:\n${input.marketContext}`,
      });
      return { ...input, analystOutput: response.text };
    }
  });

  graph.addNode({
    name: "Critic",
    execute: async (input) => {
      const response = await generateText({
        model,
        system: "You are a risk officer and short-seller critic. Challenge the analyst's thesis. Propose 3-5 critical risks or counter-arguments to the thesis, explicitly citing any concerns found in the provided Recent News or SEC Filings.",
        prompt: `Ticker: ${input.ticker}\nQuestion: ${input.research_question}\nMarket context:\n${input.marketContext}\nAnalyst Thesis:\n${input.analystOutput}`,
      });
      return { ...input, criticOutput: response.text };
    }
  });

  graph.addNode({
    name: "JSON Spec",
    execute: async (input) => {
      const response = await generateText({
        model,
        output: Output.object({ schema: thesisSchema }),
        system: "Synthesize the analyst thesis, catalysts, and critic risks into a final structured investment thesis. Generate entry/exit signal rules and backtest parameters.",
        prompt: `Ticker: ${input.ticker}\nQuestion: ${input.research_question}\nAnalyst output:\n${input.analystOutput}\nCritic output:\n${input.criticOutput}`,
      });
      return {
        ...input,
        spec: response.value
      };
    }
  });

  return graph;
};

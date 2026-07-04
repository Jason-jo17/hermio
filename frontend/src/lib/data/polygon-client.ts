// lib/data/polygon-client.ts
// Polygon.io REST + WebSocket

export class PolygonClient {
  private apiKey: string;
  private baseUrl = "https://api.polygon.io";

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getTickerDetails(ticker: string) {
    const res = await fetch(`${this.baseUrl}/v3/reference/tickers/${ticker}?apiKey=${this.apiKey}`);
    return res.json();
  }

  async getSnapshot(ticker: string) {
    const res = await fetch(`${this.baseUrl}/v2/snapshot/locale/us/markets/stocks/tickers/${ticker}?apiKey=${this.apiKey}`);
    return res.json();
  }
}

export const polygon = new PolygonClient(process.env.POLYGON_API_KEY || "");

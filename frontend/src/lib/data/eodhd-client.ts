// lib/data/eodhd-client.ts
// EODHD API wrapper

export class EODHDClient {
  private apiKey: string;
  private baseUrl = "https://eodhistoricaldata.com/api";

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getHistoricalData(ticker: string, from: string, to: string) {
    const res = await fetch(`${this.baseUrl}/eod/${ticker}?from=${from}&to=${to}&api_token=${this.apiKey}&fmt=json`);
    return res.json();
  }

  async getLiveQuote(ticker: string) {
    const res = await fetch(`${this.baseUrl}/real-time/${ticker}?api_token=${this.apiKey}&fmt=json`);
    return res.json();
  }
}

export const eodhd = new EODHDClient(process.env.EODHD_API_KEY || "");

// lib/data/fred.ts
// FRED API wrapper

export class FredClient {
  private apiKey: string;
  private baseUrl = "https://api.stlouisfed.org/fred";

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getSeries(seriesId: string) {
    const res = await fetch(`${this.baseUrl}/series/observations?series_id=${seriesId}&api_key=${this.apiKey}&file_type=json`);
    return res.json();
  }
}

export const fred = new FredClient(process.env.FRED_API_KEY || "");

// lib/data/sec-edgar.ts
// SEC EDGAR API + edgartools

export class SecEdgarClient {
  private baseUrl = "https://data.sec.gov";

  async getSubmissions(cik: string) {
    const res = await fetch(`${this.baseUrl}/submissions/CIK${cik.padStart(10, '0')}.json`);
    return res.json();
  }

  async getCompanyFacts(cik: string) {
    const res = await fetch(`${this.baseUrl}/api/xbrl/companyfacts/CIK${cik.padStart(10, '0')}.json`);
    return res.json();
  }
}

export const secEdgar = new SecEdgarClient();

// lib/db/timescale.ts
// TimescaleDB EOD prices + fundamentals

import { Pool } from 'pg';

export class TimescaleClient {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: process.env.TIMESCALE_URL,
    });
  }

  async query(sql: string, params: any[] = []) {
    return this.pool.query(sql, params);
  }

  async getHistoricalPrices(ticker: string, start: string, end: string) {
    const sql = `
      SELECT time, price
      FROM historical_prices
      WHERE symbol = $1 AND time BETWEEN $2 AND $3
      ORDER BY time ASC
    `;
    const res = await this.query(sql, [ticker, start, end]);
    return res.rows;
  }
}

export const timescale = new TimescaleClient();

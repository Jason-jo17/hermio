// lib/db/clickhouse.ts
// ClickHouse backtest warehouse

import { createClient } from '@clickhouse/client';

export class ClickHouseClient {
  private client;

  constructor() {
    this.client = createClient({
      host: process.env.CLICKHOUSE_HOST || 'http://localhost:8123',
      username: process.env.CLICKHOUSE_USER || 'default',
      password: process.env.CLICKHOUSE_PASSWORD || '',
      database: process.env.CLICKHOUSE_DB || 'fintelligence',
    });
  }

  async query(sql: string) {
    const resultSet = await this.client.query({
      query: sql,
      format: 'JSONEachRow',
    });
    return resultSet.json();
  }

  async insertBacktestResults(results: any) {
    await this.client.insert({
      table: 'backtest_results',
      values: [results],
      format: 'JSONEachRow',
    });
  }
}

export const clickhouse = new ClickHouseClient();

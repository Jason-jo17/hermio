// lib/db/questdb.ts
// QuestDB hot tick storage

import { Client } from 'pg'; // QuestDB uses Postgres wire protocol

export class QuestDBClient {
  private client: Client;

  constructor() {
    this.client = new Client({
      host: process.env.QUESTDB_HOST || 'localhost',
      port: parseInt(process.env.QUESTDB_PORT || '8812'), // Default QuestDB PG port
      user: process.env.QUESTDB_USER || 'admin',
      password: process.env.QUESTDB_PASSWORD || 'quest',
      database: 'qdb',
    });
  }

  async connect() {
    await this.client.connect();
  }

  async query(sql: string, params: any[] = []) {
    return this.client.query(sql, params);
  }

  async insertTick(ticker: string, price: number, volume: number) {
    const sql = `INSERT INTO ticks (symbol, price, volume, timestamp) VALUES ($1, $2, $3, systimestamp())`;
    return this.query(sql, [ticker, price, volume]);
  }
}

export const qdb = new QuestDBClient();

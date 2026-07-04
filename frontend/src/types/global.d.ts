declare namespace NodeJS {
  interface ProcessEnv {
    DATABASE_URL: string;
    QUESTDB_HOST?: string;
    QUESTDB_PORT?: string;
    QUESTDB_USER?: string;
    QUESTDB_PASSWORD?: string;
    CLICKHOUSE_HOST?: string;
    CLICKHOUSE_USER?: string;
    CLICKHOUSE_PASSWORD?: string;
    CLICKHOUSE_DB?: string;
    TIMESCALE_URL?: string;
    POLYGON_API_KEY?: string;
    EODHD_API_KEY?: string;
    FRED_API_KEY?: string;
    HERMES_API_KEY?: string;
  }
}

declare var process: {
  env: NodeJS.ProcessEnv;
};

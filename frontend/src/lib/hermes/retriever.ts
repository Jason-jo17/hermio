import yahooFinance from 'yahoo-finance2';

// ---------------------------------------------------------------------------
// MARKET DATA
// ---------------------------------------------------------------------------
export async function fetchMarketData(ticker: string): Promise<string> {
  try {
    const quote = (await yahooFinance.quote(ticker)) as any;
    return `Current Price: $${quote.regularMarketPrice}
52 Week High: $${quote.fiftyTwoWeekHigh}
52 Week Low: $${quote.fiftyTwoWeekLow}
Market Cap: $${quote.marketCap}
Trailing PE: ${quote.trailingPE || 'N/A'}
Forward PE: ${quote.forwardPE || 'N/A'}
Currency: ${quote.currency}`;
  } catch (e) {
    console.error(`Failed to fetch market data for ${ticker}:`, e);
    return "Market data unavailable.";
  }
}

// ---------------------------------------------------------------------------
// NEWS
// ---------------------------------------------------------------------------
export async function fetchNews(ticker: string): Promise<string> {
  try {
    const queryOptions = { newsCount: 5 };
    const result = (await yahooFinance.search(ticker, queryOptions)) as any;
    
    if (!result.news || result.news.length === 0) {
      return "Recent News: None found.";
    }

    const newsList = result.news.map((item: any) => {
      return `- [${new Date(item.providerPublishTime * 1000).toISOString().split('T')[0]}] ${item.title}`;
    }).join('\n');
    
    return `Recent News Headlines:\n${newsList}`;
  } catch (e) {
    console.error(`Failed to fetch news for ${ticker}:`, e);
    return "Recent News: Unavailable.";
  }
}

// ---------------------------------------------------------------------------
// SEC FILINGS (EDGAR)
// ---------------------------------------------------------------------------
export async function fetchSecFilings(ticker: string): Promise<string> {
  try {
    const userAgent = 'HermiroApp hermiro@example.com'; // Required by SEC API
    
    // 1. Get CIK from ticker
    const tickersRes = await fetch('https://www.sec.gov/files/company_tickers.json', {
      headers: { 'User-Agent': userAgent }
    });
    
    if (!tickersRes.ok) throw new Error('Failed to fetch SEC ticker list');
    
    const tickersData = await tickersRes.json();
    let cik = '';
    
    for (const key in tickersData) {
      if (tickersData[key].ticker.toUpperCase() === ticker.toUpperCase()) {
        cik = tickersData[key].cik_str.toString().padStart(10, '0');
        break;
      }
    }

    if (!cik) {
      return `SEC Filings: Could not find CIK for ticker ${ticker}. It may not be a US public company.`;
    }

    // 2. Fetch recent submissions
    const submissionsRes = await fetch(`https://data.sec.gov/submissions/CIK${cik}.json`, {
      headers: { 'User-Agent': userAgent }
    });

    if (!submissionsRes.ok) throw new Error('Failed to fetch SEC submissions');
    
    const subData = await submissionsRes.json();
    const recentFilings = subData.filings.recent;
    
    // Get the top 5 recent filings
    let filingsSummary = '';
    let count = 0;
    
    for (let i = 0; i < recentFilings.accessionNumber.length; i++) {
      if (count >= 5) break;
      const form = recentFilings.form[i];
      // Only care about major forms (10-K, 10-Q, 8-K)
      if (['10-K', '10-Q', '8-K'].includes(form)) {
        filingsSummary += `- [${recentFilings.filingDate[i]}] ${form}: ${recentFilings.primaryDocDescription[i]}\n`;
        count++;
      }
    }

    if (!filingsSummary) return "SEC Filings: No recent major filings (10-K, 10-Q, 8-K) found.";
    
    return `Recent Major SEC Filings:\n${filingsSummary}`;
  } catch (e) {
    console.error(`Failed to fetch SEC filings for ${ticker}:`, e);
    return "SEC Filings: Unavailable or rate limited.";
  }
}

// ---------------------------------------------------------------------------
// MACRO CONTEXT
// ---------------------------------------------------------------------------
export async function fetchMacro(): Promise<string> {
  // In production, connect to FRED (Federal Reserve Economic Data) API
  // Requires a FRED API Key: https://fred.stlouisfed.org/docs/api/fred/
  return `Macro Environment (Estimated Fallback):
- Interest rates remain elevated but are entering an easing cycle.
- Inflation showing signs of cooling but remains sticky in services.
- Note: Production FRED API key not configured, using baseline heuristics.`;
}

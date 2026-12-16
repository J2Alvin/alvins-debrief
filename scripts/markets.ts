import { MARKETS } from "../config/markets";

export interface MarketQuote {
  name: string;
  level: number;
  change: number; // absolute daily change
  changePct: number; // daily change in percent
}

// Pulls level + previous close from Yahoo's chart endpoint. No API key needed.
export function parseQuote(name: string, json: any): MarketQuote | null {
  const meta = json?.chart?.result?.[0]?.meta;
  const level = meta?.regularMarketPrice;
  const prev = meta?.chartPreviousClose ?? meta?.previousClose;
  if (typeof level !== "number" || typeof prev !== "number" || prev === 0) return null;
  const change = level - prev;
  return { name, level, change, changePct: (change / prev) * 100 };
}

async function fetchQuote(name: string, symbol: string): Promise<MarketQuote | null> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`;
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`${symbol}: HTTP ${res.status}`);
  return parseQuote(name, await res.json());
}

// Returns whichever indices succeeded; the caller decides what to do if some or all fail.
export async function fetchMarkets(): Promise<MarketQuote[]> {
  const results = await Promise.allSettled(MARKETS.map((m) => fetchQuote(m.name, m.symbol)));
  const quotes: MarketQuote[] = [];
  results.forEach((r, i) => {
    if (r.status === "fulfilled" && r.value) quotes.push(r.value);
    else console.warn(`Market fetch failed for ${MARKETS[i].symbol}`, r.status === "rejected" ? r.reason : "bad payload");
  });
  return quotes;
}

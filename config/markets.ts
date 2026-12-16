// Instruments shown in the market ticker, in display order.
// `symbol` is the Yahoo Finance symbol; `icon` is shown beside the name; `prefix` goes before the level.
export const MARKETS: Array<{ name: string; symbol: string; icon: string; prefix?: string }> = [
  { name: "NIFTY 50", symbol: "^NSEI", icon: "🇮🇳" },
  { name: "SENSEX", symbol: "^BSESN", icon: "🇮🇳" },
  { name: "USD/INR", symbol: "USDINR=X", icon: "🇮🇳", prefix: "₹" },
  { name: "GOLD", symbol: "GC=F", icon: "🟡", prefix: "$" },
  { name: "SILVER", symbol: "SI=F", icon: "⚪", prefix: "$" },
  { name: "BRENT", symbol: "BZ=F", icon: "🛢️", prefix: "$" },
  { name: "FTSE 100", symbol: "^FTSE", icon: "🇬🇧" },
  { name: "NIKKEI 225", symbol: "^N225", icon: "🇯🇵" },
  { name: "S&P 500", symbol: "^GSPC", icon: "🇺🇸" },
  { name: "NASDAQ", symbol: "^IXIC", icon: "🇺🇸" },
  { name: "BTC", symbol: "BTC-USD", icon: "🟠", prefix: "$" },
  { name: "ETH", symbol: "ETH-USD", icon: "🔷", prefix: "$" },
];

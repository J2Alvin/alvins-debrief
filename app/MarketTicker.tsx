import Marquee from "react-fast-marquee";
import { MARKETS } from "../config/markets";

export interface MarketQuote {
  name: string;
  level: number;
  change: number;
  changePct: number;
}

const UP = "#2E9E5B"; // only non-palette color: a muted green for gains
const DOWN = "#CC0000";
// Color-emoji font first so flags render as flags on Windows (which otherwise shows "IN", "US" as letters).
const EMOJI_FONT = '"Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif';

const fmt = (n: number, d = 2) =>
  n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

export default function MarketTicker({ markets }: { markets?: MarketQuote[] }) {
  // Icons and prefixes live in config/markets.ts. Show only configured instruments, in config order.
  const byName = new Map((markets ?? []).map((m) => [m.name, m]));
  const items = MARKETS.flatMap((cfg) => {
    const quote = byName.get(cfg.name);
    return quote ? [{ ...quote, icon: cfg.icon, prefix: cfg.prefix }] : [];
  });

  return (
    <div className="sticky top-0 z-50 bg-[#111111] text-[#F9F9F7] py-2 border-b border-[#111111] overflow-hidden">
      <Marquee speed={40} gradient={false} className="font-mono text-xs uppercase tracking-widest">
        {items.length > 0 ? (
          items.map((m) => {
            const up = m.change >= 0;
            return (
              <span key={m.name} className="flex items-center">
                <span className="mx-4 text-[#CC0000]">✦</span>
                <span className="mr-2 normal-case" style={{ fontFamily: EMOJI_FONT }}>
                  {m.icon}
                </span>
                <span>{m.name.replace(/\s+/g, "")}</span>
                <span className="ml-2">{m.prefix}{fmt(m.level)}</span>
                <span className="ml-2 font-bold" style={{ color: up ? UP : DOWN }}>
                  {up ? "▲" : "▼"} {fmt(Math.abs(m.changePct))}%
                </span>
              </span>
            );
          })
        ) : (
          <span className="mx-4">MARKET DATA UNAVAILABLE ✦ CHECK BACK AFTER THE NEXT REFRESH</span>
        )}
      </Marquee>
    </div>
  );
}

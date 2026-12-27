import { useEffect, useRef, useState } from "react";
import { CA } from "@/lib/data";

const numberOrNull = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value); return Number.isFinite(n) ? n : null;
};

export function useMadPrice() {
  const [price, setPrice] = useState<number | null>(null);
  const [mcap, setMcap] = useState<number | null>(null);
  const [fdv, setFdv] = useState<number | null>(null);
  const [asOf, setAsOf] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const [volume24h, setVolume24h] = useState<number | null>(null);
  const [liquidity, setLiquidity] = useState<number | null>(null);
  const [change24h, setChange24h] = useState<number | null>(null);
  const [direction, setDirection] = useState<"up" | "down" | null>(null);
  const [loading, setLoading] = useState(true);
  const prev = useRef<number | null>(null);

  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const res = await fetch(
          "https://api.dexscreener.com/latest/dex/pairs/solana/gt3dwhhkrd2mnqmmchpzdetpg4ttaa23exn1m2vwinfs"
        );
        if (!res.ok) throw new Error("Market feed unavailable");
        const data = await res.json();
        const pair = data.pairs?.find((p: { baseToken?: { address?: string } }) => p.baseToken?.address === CA);
        if (pair) {
          const newPrice = numberOrNull(pair.priceUsd);
          setPrice(newPrice);
          setMcap(numberOrNull(pair.marketCap));
          setFdv(numberOrNull(pair.fdv));
          setVolume24h(numberOrNull(pair.volume?.h24));
          setLiquidity(numberOrNull(pair.liquidity?.usd));
          setChange24h(numberOrNull(pair.priceChange?.h24));
          setAsOf(new Date().toISOString());
          setStale(false);
          if (prev.current != null && newPrice != null) {
            setDirection(newPrice > prev.current ? "up" : newPrice < prev.current ? "down" : null);
          }
          prev.current = newPrice;
        } else { setStale(true); }
      } catch (e) {
        setStale(true);
        console.error("Price fetch failed", e);
      } finally {
        setLoading(false);
      }
    };

    fetchPrice();
    const interval = setInterval(fetchPrice, 15000);
    return () => clearInterval(interval);
  }, []);

  return { price, mcap, fdv, asOf, stale, volume24h, liquidity, change24h, direction, loading };
}

export function fmtPrice(n: number | null) {
  if (n == null) return "—";
  if (n >= 1) return `$${n.toFixed(4)}`;
  if (n >= 0.01) return `$${n.toFixed(6)}`;
  return `$${n.toFixed(10)}`;
}

export function fmtUsd(n: number | null) {
  if (n == null) return "—";
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(2)}K`;
  return `$${n.toFixed(2)}`;
}

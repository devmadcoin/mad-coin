export const quoteAssets = {
  SOL: { mint: "So11111111111111111111111111111111111111112", decimals: 9 },
  USDC: { mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", decimals: 6 },
} as const;
export type QuoteAsset = keyof typeof quoteAssets;
const MAX_U64 = 18446744073709551615n;
const ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

export function validSolanaMint(value: string): boolean {
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value)) return false;
  let leading = 0;
  while (value[leading] === "1") leading++;
  let n = 0n;
  for (const char of value.slice(leading)) n = n * 58n + BigInt(ALPHABET.indexOf(char));
  let significant = 0;
  while (n > 0n) { significant++; n >>= 8n; }
  return leading + significant === 32;
}

export function toRawQuoteAmount(value: string, decimals: number): string {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 18) throw new Error("Use token decimals from 0 to 18.");
  const normalized = value.trim();
  if (!/^\d{1,20}(?:\.\d{1,18})?$/.test(normalized)) throw new Error("Enter a token amount as a regular decimal number.");
  const [whole, fraction = ""] = normalized.split(".");
  if (fraction.length > decimals) throw new Error("Amount has more decimal places than this token supports.");
  const base = BigInt(whole + fraction.padEnd(decimals, "0"));
  if (base < 1n || base > MAX_U64) throw new Error("Token amount is outside the supported range.");
  return base.toString();
}

export function formatRawQuoteAmount(raw: string, decimals: number): string {
  const s = raw.padStart(decimals + 1, "0");
  if (!decimals) return s;
  const whole = s.slice(0, -decimals);
  const fraction = s.slice(-decimals).replace(/0+$/, "");
  return fraction ? whole + "." + fraction : whole;
}

export type ReadOnlyQuote = {
  output: string;
  asset: QuoteAsset;
  inputBaseUnits: string;
  receivedAt: string;
  priceImpactPercent: number | null;
  platformFeeBps: number | null;
  router: string | null;
};

type QuoteInput = { mint: string; amount: string; decimals: number; output: QuoteAsset };
type RequestOptions = { signal?: AbortSignal; fetcher?: typeof fetch };
export async function getReadOnlyQuote(input: QuoteInput, opts: RequestOptions = {}): Promise<ReadOnlyQuote> {
  const mint = input.mint.trim();
  if (!validSolanaMint(mint)) throw new Error("Enter a valid Solana token mint address.");
  const asset = quoteAssets[input.output];
  if (!asset || mint === asset.mint) throw new Error("Choose a different output asset from the token you entered.");
  const baseUnits = toRawQuoteAmount(input.amount, input.decimals);
  const url = new URL("https://api.jup.ag/swap/v2/order");
  url.search = new URLSearchParams({ inputMint: mint, outputMint: asset.mint, amount: baseUnits }).toString();
  let response: Response;
  try {
    response = await (opts.fetcher ?? fetch)(url, { method: "GET", credentials: "omit", cache: "no-store",
      redirect: "error", referrerPolicy: "no-referrer", signal: opts.signal ? AbortSignal.any([opts.signal, AbortSignal.timeout(6500)]) : AbortSignal.timeout(6500) });
  } catch {
    throw new Error("Live quote couldn't be reached. Check your connection or try again.");
  }
  if (response.status === 429) throw new Error("Live quotes are rate-limited. Wait a moment and retry.");
  if (response.status === 401 || response.status === 403) throw new Error("The quote service did not allow this request.");
  if (response.status === 400 || response.status === 404) throw new Error("No usable route was returned. Check the mint and amount.");
  if (!response.ok) throw new Error("The live quote service is temporarily unavailable.");
  const body = await response.json().catch(() => null);
  if (!body || body.error || body.errorCode || body.transaction || body.taker ||
      body.inputMint !== mint || body.outputMint !== asset.mint || body.inAmount !== baseUnits ||
      typeof body.outAmount !== "string" || !/^\d{1,20}$/.test(body.outAmount) ||
      BigInt(body.outAmount) < 1n || BigInt(body.outAmount) > MAX_U64) {
    throw new Error("No usable route was returned for this exact mint and amount.");
  }
  const rawImpact = body.priceImpactPct;
  const impact = (typeof rawImpact === "number" || (typeof rawImpact === "string" && rawImpact.trim() !== "")) ? Number(rawImpact) * 100 : NaN;
  return {
    output: formatRawQuoteAmount(body.outAmount, asset.decimals),
    asset: input.output,
    inputBaseUnits: baseUnits,
    receivedAt: new Date().toISOString(),
    priceImpactPercent: Number.isFinite(impact) ? impact : null,
    platformFeeBps: Number.isInteger(body.feeBps) && body.feeBps >= 0 && body.feeBps <= 10_000 ? body.feeBps : null,
    router: ["metis","jupiterz","dflow","okx"].includes(body.router) ? body.router : null,
  };
}

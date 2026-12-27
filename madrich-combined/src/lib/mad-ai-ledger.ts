// Reviewed public snapshot only. No private wallet identifiers or credentials.
export const snapshot = Object.freeze({
  asOf: "2026-12-26T18:18:00Z",
  displayAsOf: "Dec 26, 2026 · 10:18 AM PT",
  balance: 0 as number | null,
  sol: 0,
  tokens: 0,
});
export type LedgerEntry = { at: string; kind: "fee" | "expense" | "funding" | "gift" | "transfer"; usd: number; evidence: string };
export type VerifiedLaunch = { name: string; symbol: string; mint: string; pair: string; pairMint: string; launchedAt: string; tx: string; feeUsd: number; expenseUsd: number; forecast?: {at: string; profitable: boolean}; outcome?: {at: string; realizedNetUsd: number} };
export const ledger: LedgerEntry[] = [];
export const launches: VerifiedLaunch[] = [];
export const periods = ["Day", "Week", "Month", "Year"] as const;
export type Period = typeof periods[number];
const day = 86400000;
const days: Record<Period, number> = { Day: 1, Week: 7, Month: 30, Year: 365 };
export function report(entries: LedgerEntry[], projects: VerifiedLaunch[], period: Period | "All", end: number) {
  const start = period === "All" ? -Infinity : end - days[period] * day;
  const included = entries.filter(e => !!e.evidence && Number.isFinite(e.usd) && e.usd >= 0 && Date.parse(e.at) >= start && Date.parse(e.at) <= end);
  const sum = (kind: LedgerEntry["kind"]) => included.filter(e => e.kind === kind).reduce((a,e) => a+e.usd,0);
  const fees = sum("fee"), costs = sum("expense"), net = fees-costs;
  const resolved = projects.filter(p => p.forecast && p.outcome && Date.parse(p.forecast.at)<Date.parse(p.launchedAt) && Date.parse(p.launchedAt)<=Date.parse(p.outcome.at) && Date.parse(p.outcome.at)>=start && Date.parse(p.outcome.at)<=end && Number.isFinite(p.outcome.realizedNetUsd));
  const correct = resolved.filter(p=>p.forecast!.profitable===(p.outcome!.realizedNetUsd>0)).length;
  return {fees,costs,net,roi: costs>0?net/costs*100:null,accuracy:resolved.length?correct/resolved.length*100:null,resolved:resolved.length};
}

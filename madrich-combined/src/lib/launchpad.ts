export const CAP = 20_000_000;
export const REVIEW_MINIMUM = 85;
export const OPENING_WINDOW_MS = 5 * 60_000;

export type LinkKind = "website" | "xProfile" | "xPost" | "github";
export type Pair = "SOL" | "USDC";
export type ProjectKind = "Meme" | "Working tech";
export type Finding = "unknown" | "verified" | "failed";

export const pairs = {
  SOL: { reason: "Natural for SOL buyers. Compare route depth and account for SOL price swings.", exampleReserve: 150 },
  USDC: { reason: "Stablecoin-denominated quotes. Use only if the intended exit route has sufficient depth.", exampleReserve: 20_000 },
} satisfies Record<Pair, {reason: string; exampleReserve: number}>;

export const linkTitles: Record<LinkKind, string> = {
  website: "Official website", xProfile: "X profile", xPost: "Launch post", github: "GitHub repository",
};

export function safeLink(value: string, kind: LinkKind) {
  if (!value.trim()) return null;
  try {
    const u = new URL(value.trim());
    if (u.protocol !== "https:" || u.username || u.password || u.port) return null;
    if (kind === "xProfile" || kind === "xPost") {
      if (!["x.com", "www.x.com", "twitter.com", "www.twitter.com"].includes(u.hostname)) return null;
      if (kind === "xProfile" && !/^\/[a-z\d_]{1,15}\/?$/i.test(u.pathname)) return null;
      if (kind === "xPost" && !/^\/[a-z\d_]{1,15}\/status\/\d+\/?$/i.test(u.pathname)) return null;
      return new URL(u.pathname.replace(/\/$/, ""), "https://x.com").href;
    }
    if (kind === "github") {
      if (!["github.com", "www.github.com"].includes(u.hostname) || !/^\/[a-z\d_.-]+\/[a-z\d_.-]+\/?$/i.test(u.pathname)) return null;
      return new URL(u.pathname.replace(/\/$/, ""), "https://github.com").href;
    }
    if (!u.hostname.includes(".") || u.hostname.startsWith("[") || /^(?:\d+\.){3}\d+$/.test(u.hostname) ||
      /(?:^|\.)(?:localhost|local|internal|test|invalid)$/.test(u.hostname)) return null;
    u.hash = "";
    return u.href;
  } catch { return null; }
}

export const checks = [
  { key: "mint", group: "control", label: "Mint and freeze authorities checked", weight: 20, hard: true },
  { key: "liquidity", group: "control", label: "Liquidity ownership and withdrawal rights checked", weight: 20, hard: true },
  { key: "pair", group: "market", label: "SOL/USDC pairing rationale supported", weight: 10, hard: false },
  { key: "exits", group: "market", label: "Realistic sell sizes and route tested", weight: 15, hard: false },
  { key: "wallets", group: "allocations", label: "Team wallets and allocations disclosed", weight: 10, hard: false },
  { key: "unlocks", group: "allocations", label: "Unlock dates and vesting verified", weight: 10, hard: false },
  { key: "claims", group: "claims", label: "Core claims backed by evidence", weight: 10, hard: false },
  { key: "product", group: "claims", label: "Working feature tested, or meme scope confirmed", weight: 5, hard: false },
] as const;
export type CheckKey = typeof checks[number]["key"];
export type Evidence = Partial<Record<CheckKey, Finding>>;

export function evidenceScore(evidence: Evidence, kind: ProjectKind) {
  const groups = { control: 0, market: 0, allocations: 0, claims: 0 };
  const missing = [];
  for (const c of checks) {
    if (evidence[c.key] === "verified") groups[c.group] += c.weight;
    else if (c.hard || (kind === "Working tech" && c.key === "product")) missing.push(c.label);
  }
  const score = Object.values(groups).reduce((a,b) => a+b, 0);
  return { groups, missing, score, ready: score >= REVIEW_MINIMUM && missing.length === 0 };
}

export function previewExit(tokenAmount: number, tokenReserve: number, quoteReserve: number, venueFeeBps = 100) {
  if (![tokenAmount,tokenReserve,quoteReserve,venueFeeBps].every(Number.isFinite) ||
    tokenAmount <= 0 || tokenReserve <= 0 || quoteReserve <= 0 || venueFeeBps < 0 || venueFeeBps >= 10_000) return null;
  const effective = tokenAmount * (1 - venueFeeBps / 10_000);
  const spot = tokenAmount / tokenReserve * quoteReserve;
  const net = effective / (tokenReserve + effective) * quoteReserve;
  const gross = tokenAmount / (tokenReserve + tokenAmount) * quoteReserve;
  if (![spot,net,gross].every(Number.isFinite) || spot <= 0 || net <= 0) return null;
  return { net, spot, venueFeeCost: gross - net, impactPct: (1 - gross / spot) * 100 };
}

export type AllocationRequest = { wallet: string; amount: number; submittedAt: number; eligible: boolean };
export function simulateOpening(requests: AllocationRequest[], supply: number, openAt: number, finalizeAt: number) {
  if (!Number.isSafeInteger(supply) || supply < 1 || !Number.isFinite(openAt) || !Number.isFinite(finalizeAt)) throw new Error("Invalid opening parameters");
  const end = openAt + OPENING_WINDOW_MS;
  const requested = new Map<string, number>();
  const denied: Array<{wallet: string; reason: string}> = [];
  for (const r of requests) {
    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(r.wallet) || !Number.isSafeInteger(r.amount) || r.amount < 1 || !Number.isFinite(r.submittedAt)) {
      denied.push({wallet:r.wallet, reason:"Invalid request"}); continue;
    }
    if (!r.eligible) { denied.push({wallet:r.wallet, reason:"Not eligible in this simulated snapshot"}); continue; }
    if (r.submittedAt < openAt || r.submittedAt >= end || r.submittedAt > finalizeAt) { denied.push({wallet:r.wallet, reason:"Outside opening window"}); continue; }
    const sum = (requested.get(r.wallet) ?? 0) + r.amount;
    if (sum > CAP) { denied.push({wallet:r.wallet, reason:"Would exceed 20M initial wallet cap"}); continue; }
    requested.set(r.wallet, sum);
  }
  const total = [...requested.values()].reduce((a,b)=>a+BigInt(b),0n);
  const complete = finalizeAt >= end;
  const allocations = complete ? [...requested].map(([wallet,amount]) => ({
    wallet, amount, allocated: total <= BigInt(supply) ? amount : Number(BigInt(amount) * BigInt(supply) / total),
  })).sort((a,b)=> a.wallet < b.wallet ? -1 : a.wallet > b.wallet ? 1 : 0) : [];
  return { allocations, denied, complete, unallocated: supply - allocations.reduce((a,b)=>a+b.allocated,0) };
}

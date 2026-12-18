import { test } from "node:test";
import assert from "node:assert/strict";
import { CAP, OPENING_WINDOW_MS, checks, evidenceScore, previewExit, safeLink, simulateOpening } from "../src/lib/launchpad.ts";

const wallet = "A".repeat(32);
const other = "B".repeat(32);
const t = 1_000;
const start = OPENING_WINDOW_MS + t;
const verified = Object.fromEntries(checks.map(c => [c.key, "verified"]));
test("unknowns earn zero; 85 only means eligible for human review", () => {
  assert.equal(evidenceScore({}, "Meme").score, 0);
  assert.equal(evidenceScore({}, "Meme").ready, false);
  assert.equal(evidenceScore({...verified, exits:"unknown"}, "Meme").score,85);
  assert.equal(evidenceScore({...verified, exits:"unknown"}, "Meme").ready,true);
});
test("working-tech blocker applies even to a 95-point score", () => {
  assert.equal(evidenceScore({...verified, product:"unknown"}, "Working tech").score,95);
  assert.equal(evidenceScore({...verified, product:"unknown"}, "Working tech").ready,false);
  assert.equal(evidenceScore({...verified, liquidity:"failed"}, "Meme").ready,false);
});
test("link inputs are normalized and enforce type-specific boundaries", () => {
  assert.equal(safeLink("https://twitter.com/creator/status/42?s=1","xPost"),"https://x.com/creator/status/42");
  assert.equal(safeLink("https://github.com/owner/project?tab=readme","github"),"https://github.com/owner/project");
  for (const url of ["javascript:alert(1)","http://x.com/creator","https://x.com.evil.example/creator","https://user:pass@x.com/creator","https://x.com:123/creator","https://x.com/creator/status/42"]) assert.equal(safeLink(url,"xProfile"),null,url);
  assert.equal(safeLink("https://127.0.0.1/","website"),null);
  assert.equal(safeLink("https://project.example.com/about","website"),"https://project.example.com/about");
});
test("quote is nonlinear, net of the illustrative fee; invalid values fail closed", () => {
  const q=previewExit(100_000,1_000_000,150);
  assert.equal(q.spot,15);
  assert.ok(Math.abs(q.net-13.512283894449499) < 1e-10);
  assert.ok(q.net<q.spot);
  assert.ok(previewExit(200_000,1_000_000,150).impactPct > q.impactPct);
  assert.equal(previewExit(-1,1_000_000,150),null);
  assert.equal(previewExit(Infinity,1_000_000,150),null);
});
test("wallet cap is cumulative; allocation waits until closing and rejects ineligible and late requests", () => {
  const events=[
    {wallet,amount:CAP,submittedAt:t,eligible:true},
    {wallet,amount:1,submittedAt:t+1,eligible:true},
    {wallet:other,amount:CAP,submittedAt:t+2,eligible:true},
    {wallet:"C".repeat(32),amount:7,submittedAt:t+3,eligible:false},
    {wallet:"D".repeat(32),amount:7,submittedAt:start,eligible:true},
  ];
  assert.equal(simulateOpening(events,10_000_000,t,start-1).complete,false);
  assert.deepEqual(simulateOpening(events,10_000_000,t,start-1).allocations,[]);
  const close=simulateOpening(events,10_000_000,t,start);
  assert.equal(close.complete,true);
  assert.deepEqual(close.allocations.map(a=>a.allocated),[5_000_000,5_000_000]);
  assert.match(close.denied[0].reason,/exceed/);
  assert.match(close.denied[1].reason,/eligible/);
  assert.match(close.denied[2].reason,/Outside/);
});
test("rounding never overallocates", () => {
  const events=[wallet,other].map(w=>({wallet:w,amount:CAP,submittedAt:t,eligible:true}));
  const a=simulateOpening(events,5,t,start);
  assert.equal(a.allocations.reduce((sum,x)=>sum+x.allocated,0),4);
  assert.equal(a.unallocated,1);
});

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowDownRight, ArrowRight, Check, CircleAlert, Code2, FlaskConical, Link2,
  LockKeyhole, ScrollText, ShieldCheck, Wallet,
} from "lucide-react";
import {
  CAP, checks, evidenceScore, linkTitles, pairs, previewExit, safeLink, simulateOpening,
  OPENING_WINDOW_MS, REVIEW_MINIMUM, type Evidence, type LinkKind, type Pair, type ProjectKind,
} from "@/lib/launchpad";
import { getReadOnlyQuote, quoteAssets, type QuoteAsset, type ReadOnlyQuote } from "@/lib/launchpad-quote";
import "./launchpad.css";

type Fields = { name: string; ticker: string; description: string; pair: Pair; pairReason: string; kind: ProjectKind } & Record<LinkKind, string>;
type Draft = { id: string; time: string; fields: Fields };
const initial: Fields = {name:"", ticker:"", description:"", pair:"SOL", pairReason:"",kind:"Meme", website:"", xProfile:"", xPost:"", github:""};
const linkKeys = Object.keys(linkTitles) as LinkKind[];
const storageKey = "mad-launchpad.local-drafts.v1";
const examples: Record<string, Evidence> = {
  incomplete: {},
  ready: Object.fromEntries(checks.map(c => [c.key, "verified"])) as Evidence,
  block: { mint:"verified", liquidity:"verified", pair:"verified", exits:"verified", wallets:"verified", unlocks:"verified", claims:"verified", product:"failed" },
};
const groupTitle = {control:"Control & liquidity",market:"Pair & exit checks",allocations:"Allocations & unlocks",claims:"Project & tech claims"};
const groupMax = {control:40,market:25,allocations:20,claims:15};
const num = new Intl.NumberFormat("en-US");
const fractional = new Intl.NumberFormat("en-US",{maximumFractionDigits:6});
const demoWallet = "A".repeat(32);
const secondWallet = "B".repeat(32);
const thirdWallet = "C".repeat(32);
const fourthWallet = "D".repeat(32);
function isFields(v: unknown): v is Fields {
  if (!v || typeof v !== "object") return false;
  const x = v as Record<string, unknown>;
  return Object.keys(initial).every(k => typeof x[k] === "string") && ["SOL","USDC"].includes(String(x.pair)) && ["Meme","Working tech"].includes(String(x.kind));
}
function readDrafts(): Draft[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(v)) return [];
    return v.filter((x): x is Draft => x && typeof x.id==="string" && typeof x.time==="string" && isFields(x.fields)).slice(0,50);
  } catch { return []; }
}
function ScrollHeading({code, title, note}:{code:string;title:string;note:string}) {
  return <header className="lp-heading"><span>{code}</span><h2>{title}</h2><p>{note}</p></header>;
}
function LiveQuote() {
  const [mint, setMint] = useState("");
  const [amount, setAmount] = useState("");
  const [decimals, setDecimals] = useState("");
  const [output, setOutput] = useState<QuoteAsset>("USDC");
  const [result, setResult] = useState<ReadOnlyQuote | null>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => current.current?.abort(), []);
  function clear() {
    current.current?.abort();current.current=null;
    setResult(null);setStatus("");setLoading(false);
  }
  async function request(e: FormEvent) {
    e.preventDefault();
    clear();
    const controller = new AbortController();
    current.current=controller;setLoading(true);
    try {
      const next=await getReadOnlyQuote({mint,amount,decimals:decimals === "" ? NaN : Number(decimals),output},{signal:controller.signal});
      if(current.current===controller)setResult(next);
    } catch(error) {
      if(current.current===controller)setStatus(error instanceof Error ? error.message : "No live quote was available.");
    } finally {
      if(current.current===controller){setLoading(false);current.current=null;}
    }
  }
  return <details className="lp-history lp-live" open>
    <summary>Live read-only Jupiter estimate</summary>
    <p className="lp-small">For existing Solana mainnet tokens only. This gets a route estimate without a wallet or a transaction. It is separate from the simulation and does not affect the evidence score.</p>
    <form className="lp-form" onSubmit={request}>
      <label>Input token mint<input required maxLength={44} value={mint} onChange={e=>{clear();setMint(e.target.value);}} placeholder="Public Solana mint address"/></label>
      <div className="lp-grid">
        <label>Live quote token amount<input required inputMode="decimal" maxLength={30} value={amount} onChange={e=>{clear();setAmount(e.target.value);}} placeholder="0.1"/></label>
        <label>Input token decimals<input required type="number" min={0} max={18} step={1} value={decimals} onChange={e=>{clear();setDecimals(e.target.value);}} placeholder="9"/></label>
      </div>
      <label>Live quote output asset<select value={output} onChange={e=>{clear();setOutput(e.target.value as QuoteAsset);}}><option>SOL</option><option>USDC</option></select></label>
      <div className="lp-hero-actions">
        <button className="lp-primary" disabled={loading} type="submit">{loading?"Fetching quote…":"Get live quote"}</button>
        <button className="lp-secondary" type="button" onClick={()=>{clear();setMint(quoteAssets.SOL.mint);setAmount("0.1");setDecimals("9");setOutput("USDC");}}>Load SOL → USDC example</button>
      </div>
      <p className="lp-status" role="status">{status || (loading ? "Requesting a Jupiter route…" : "")}</p>
      {result && <div className="lp-mini" aria-live="polite"><h3>{result.output} {result.asset} estimated</h3><p>{new Date(result.receivedAt).toLocaleString()} · Jupiter{result.router ? ` · ${result.router}` : ""}</p>
        <p>Quoted price impact: {result.priceImpactPercent===null?"not supplied":`${fractional.format(result.priceImpactPercent)}%`} · Jupiter fee: {result.platformFeeBps===null?"not supplied":`${result.platformFeeBps} bps`}</p>
        <p>Network fees are not measured. Routes and prices can change; fills are not guaranteed.</p>
      </div>}
    </form>
  </details>;
}
export default function Launchpad() {
  const [input, setInput] = useState<Fields>(initial);
  const [history, setHistory] = useState(readDrafts);
  const [active, setActive] = useState<Draft | null>(()=>readDrafts()[0] ?? null);
  const [formStatus, setFormStatus] = useState("");
  const [scenario, setScenario] = useState("incomplete");
  const [quotePair, setQuotePair] = useState<Pair>("SOL");
  const [quoteAmount, setQuoteAmount] = useState("100000");
  const [requestAmount, setRequestAmount] = useState("12000000");
  const [completed, setCompleted] = useState(false);
  const [allocationStatus,setAllocationStatus] = useState("");
  const [downloadStatus,setDownloadStatus] = useState("");
  const candidate = active?.fields;
  const evidence = evidenceScore(candidate ? examples.incomplete : examples[scenario], candidate?.kind ?? (scenario === "block" ? "Working tech" : "Meme"));
  const quote = previewExit(Number(quoteAmount), 1_000_000, pairs[quotePair].exampleReserve);
  const [simAmount, setSimAmount] = useState(12_000_000);
  const set = <K extends keyof Fields>(k: K, v: Fields[K]) => { setInput(prev => ({...prev,[k]:v})); setFormStatus(""); };

  const openAt = 0;
  const sim = simulateOpening([
    { wallet:demoWallet, amount:simAmount, submittedAt:2_000, eligible:true },
    { wallet:demoWallet, amount:10_000_000, submittedAt:15_000, eligible:true },
    { wallet:secondWallet, amount:17_000_000, submittedAt:90_000, eligible:true },
    { wallet:thirdWallet, amount:8_000_000, submittedAt:100_000, eligible:false },
    { wallet:fourthWallet, amount:4_000_000, submittedAt:300_000, eligible:true },
  ], 25_000_000, openAt, completed ? OPENING_WINDOW_MS : 120_000);

  function save(e: FormEvent) {
    e.preventDefault();
    const name = input.name.trim(), ticker=input.ticker.trim(), description=input.description.trim(), pairReason=input.pairReason.trim();
    if (!name || !/^[a-zA-Z0-9]{2,10}$/.test(ticker) || description.length < 12 || pairReason.length < 12) {
      setFormStatus("Enter a project name, a 2–10 character ticker, and at least 12 characters for each explanation.");return;
    }
    const fields={...input,name,ticker:ticker.toUpperCase(),description,pairReason};
    for(const key of linkKeys) {
      const normalized = safeLink(fields[key],key);
      if (fields[key].trim() && !normalized) {setFormStatus(`Enter a valid HTTPS ${linkTitles[key].toLowerCase()} link.`);return;}
      fields[key] = normalized ?? "";
    }
    if (fields.xProfile && fields.xPost && new URL(fields.xProfile).pathname.split("/")[1].toLowerCase() !== new URL(fields.xPost).pathname.split("/")[1].toLowerCase()) {
      setFormStatus("The X post must come from the submitted profile.");return;
    }
    const next={id:crypto.randomUUID(),time:new Date().toISOString(),fields};
    if(history.length >= 50) {setFormStatus("Local history is full. Export the receipts you want before clearing site data.");return;}
    const saved=[next,...history];
    try {localStorage.setItem(storageKey,JSON.stringify(saved));}
    catch {setFormStatus("This browser did not allow local storage. No draft was saved.");return;}
    setHistory(saved);setActive(next);setQuotePair(fields.pair);setFormStatus("Draft saved in this browser. Links are still unverified.");
  }

  function download() {
    if (!active) return;
    const body = {
      schema:"mad-launchpad-demo/v1", mode:"local prototype", chain:"Solana design; no network connected",
      id:active.id, savedAt:active.time, project:{...active.fields},
      links:Object.fromEntries(linkKeys.filter(k=>active.fields[k]).map(k=>[k,{url:active.fields[k],status:"unverified"}])),
      evidence: evidenceScore({},active.fields.kind), creatorTrackRecord:"not verified",
      signing:"not enabled", note:"Local export, not an official verification or launch approval.",
    };
    const url=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)+"\n"],{type:"application/json"}));
    const anchor=document.createElement("a"); anchor.href=url; anchor.download=`mad-${active.fields.ticker.toLowerCase()}-draft.json`;anchor.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);setDownloadStatus("Receipt prepared for download.");
  }

  return <main className="lp">
    <div className="lp-wrap">
      <section className="lp-hero" aria-labelledby="lp-title">
        <div className="lp-eyebrow"><span className="lp-dot"/> Solana design preview <span className="lp-chip">SIMULATION ONLY</span></div>
        <h1 id="lp-title">MAD <em>Launchpad</em></h1>
        <p>Research before launch. Show the receipts. Give buyers a way to understand the exit.</p>
        <div className="lp-hero-actions"><a className="lp-primary" href="#launch-application">Draft a launch <ArrowRight size={17}/></a><a className="lp-secondary" href="#launch-evidence">See the review rules</a></div>
        <div className="lp-guard"><LockKeyhole size={16}/> No wallet connection, transactions, launch approval, or live funds in this preview.</div>
      </section>
      <div className="lp-stack">
        <section id="launch-application" className="lp-card">
          <ScrollHeading code="01 · CREATOR INTAKE" title="Start with the case for it" note="Anyone can draft a pitch. Submitting a link does not verify who controls it."/>
          <form className="lp-form" onSubmit={save}>
            <div className="lp-grid">
              <label>Project name<input required maxLength={64} placeholder="Example launch" value={input.name} onChange={e=>set("name",e.target.value)}/></label>
              <label>Ticker<input required maxLength={10} placeholder="EXAMPLE" value={input.ticker} onChange={e=>set("ticker",e.target.value)}/></label>
            </div>
            <label>What are you launching?<textarea required maxLength={600} rows={3} placeholder="What can we verify, and where is the evidence?" value={input.description} onChange={e=>set("description",e.target.value)}/></label>
            <div className="lp-grid">
              <label>Project type<select aria-label="Project type" value={input.kind} onChange={e=>set("kind",e.target.value as ProjectKind)}><option>Meme</option><option>Working tech</option></select></label>
              <label>Quote asset<select aria-label="Quote asset" value={input.pair} onChange={e=>set("pair",e.target.value as Pair)}><option>SOL</option><option>USDC</option></select></label>
            </div>
            <label>Why this pair?<textarea required maxLength={400} rows={2} value={input.pairReason} onChange={e=>set("pairReason",e.target.value)} placeholder={pairs[input.pair].reason}/></label>
            <div className="lp-grid">{linkKeys.map(k=><label key={k}><span><Link2 size={14}/> {linkTitles[k]}</span><input type="url" maxLength={400} value={input[k]} onChange={e=>set(k,e.target.value)} placeholder={k==="website"?"https://your-project.com":k==="xProfile"?"https://x.com/yourhandle":k==="xPost"?"https://x.com/yourhandle/status/123":"https://github.com/owner/repo"}/></label>)}</div>
            <button className="lp-primary" type="submit">Save local draft <ArrowRight size={16}/></button>
            <p className="lp-status" role="status">{formStatus || "Drafts stay in this browser. Don’t enter private keys or confidential data."}</p>
          </form>
          {history.length>0 && <details className="lp-history"><summary>Local revision history ({history.length})</summary><ul>{history.map(h=><li key={h.id}><button type="button" onClick={()=>{setActive(h);setQuotePair(h.fields.pair);setDownloadStatus("");}} aria-pressed={h.id===active?.id}>{h.fields.name} · {new Date(h.time).toLocaleString()}</button></li>)}</ul></details>}
        </section>
        <section id="launch-evidence" className="lp-card">
          <ScrollHeading code="02 · EVIDENCE & PROVENANCE" title="Proof, not hype" note={`${REVIEW_MINIMUM}/100 is a threshold for human review, not approval, a safety guarantee, or a return forecast.`}/>
          <div className="lp-score">
            <div className="lp-score-number"><strong>{evidence.score}</strong><small> / 100</small></div>
            <div><b>{evidence.ready?"Example: eligible for human review":"Not ready for human review"}</b><p>{candidate ? "Unreviewed local draft" : "Illustrative rubric values only"}</p></div>
          </div>
          {!candidate && <label className="lp-scenario">Illustrative example<select value={scenario} onChange={e=>setScenario(e.target.value)}><option value="incomplete">No verified evidence</option><option value="ready">All example checks passed</option><option value="block">95-point working-tech example blocked</option></select></label>}
          <div className="lp-bars">{Object.entries(evidence.groups).map(([k,v])=>{
            const group=k as keyof typeof groupTitle;
            return <div key={k}><p><span>{groupTitle[group]}</span><b>{v} / {groupMax[group]}</b></p><progress max={groupMax[group]} value={v} aria-label={groupTitle[group]}/></div>;
          })}</div>
          {!!evidence.missing.length && <div className="lp-alert"><CircleAlert size={18}/><div><strong>Hard blockers</strong><ul>{evidence.missing.map(x=><li key={x}>{x}</li>)}</ul></div></div>}
          <details className="lp-history"><summary>Review all weighted checks</summary><ul>{checks.map(c=><li key={c.key}>{c.weight} pts · {c.label} · {(candidate ? examples.incomplete : examples[scenario])[c.key] ?? "unknown"}</li>)}</ul></details>
          <p className="lp-small">Unknown or failed checks earn no points. When a project claims working tech, verifying a real feature is mandatory regardless of the numerical score.</p>
        </section>
        <section id="launch-receipt" className="lp-card">
          <ScrollHeading code="03 · LAUNCH RECEIPT" title="What can buyers verify?" note="The agent prepares the research and receipt. Only a designated human signer could authorize a future launch."/>
          <div className="lp-receipt-top"><ScrollText size={22}/><div><strong>{candidate?`${candidate.name} · ${candidate.ticker}`:"No draft selected"}</strong><p>{candidate?`Solana · ${candidate.pair} quote asset · ${candidate.kind}`:"Save a local draft to see its links and pairing rationale here."}</p></div></div>
          {candidate && <><p>{candidate.description}</p><p><b>Pair rationale:</b> {candidate.pairReason}</p></>}
          <dl className="lp-links">{linkKeys.map(k=>{
            const link=candidate && safeLink(candidate[k],k);
            return <div key={k}><dt>{linkTitles[k]}</dt><dd>{link?<a href={link} target="_blank" rel="noopener noreferrer">Open submitted link ↗</a>:"Not provided"}<span className="lp-chip">{link?"UNVERIFIED":"MISSING"}</span></dd></div>;
          })}</dl>
          <div className="lp-alert lp-neutral"><Code2 size={19}/><div><b>GitHub build evidence · not verified</b><p>Confirm repository control and original work, pin a commit, build it in an isolated sandbox, test a README claim, and match the deployment if claimed. Never mark a build as an audit.</p></div></div>
          <div className="lp-workflow">
            <div><Check size={16}/><span>Creator drafts</span></div>
            <div><ShieldCheck size={16}/><span>Agent prepares evidence</span></div>
            <div><Wallet size={16}/><span>Human approves &amp; signs later</span></div>
          </div>
          {active && <><button className="lp-secondary" onClick={download}>Download draft receipt</button><span className="lp-small" role="status"> {downloadStatus}</span></>}
        </section>
        <section id="launch-track-record" className="lp-card">
          <ScrollHeading code="04 · CREATOR TRACK RECORD" title="What held up after launch?" note="Peak market cap does not count. Include all attributable launches, even failures. Don’t assume two wallets have the same owner."/>
          <p className="lp-track-status">No verified creator history</p>
          <div className="lp-grid">{["Day 7","Day 30"].map(day=><div key={day} className="lp-mini"><h3>{day}</h3><ul><li>Realistic exit size <span>Unknown</span></li><li>Liquidity retained <span>Unknown</span></li><li>Vesting honored <span>Unknown</span></li><li>Milestones delivered <span>Unknown</span></li></ul></div>)}</div>
        </section>
        <section id="launch-quote" className="lp-card">
          <ScrollHeading code="05 · SELL QUOTE LAB" title="What would an exit look like?" note="Simulated pool only. This is not a live quote, order, or market price."/>
          <div className="lp-form lp-grid"><label>Quote asset<select aria-label="Exit quote asset" value={quotePair} onChange={e=>setQuotePair(e.target.value as Pair)}><option>SOL</option><option>USDC</option></select></label>
          <label>Tokens to sell<input type="number" min="1" max="1000000000" value={quoteAmount} aria-label="Tokens to sell" onChange={e=>setQuoteAmount(e.target.value)}/></label></div>
          <p className="lp-small">Example reserves: 1,000,000 tokens and {num.format(pairs[quotePair].exampleReserve)} {quotePair}. Example fee: 1%. Network costs and extra routing fees are excluded.</p>
          {quote && Number(quoteAmount)<=1_000_000_000 ? <dl className="lp-result" aria-live="polite"><div><dt>Est. output, after example pool fee</dt><dd>{fractional.format(quote.net)} {quotePair}</dd></div><div><dt>At spot, before costs</dt><dd>{fractional.format(quote.spot)} {quotePair}</dd></div><div><dt>Pool impact (before fee)</dt><dd><ArrowDownRight size={17}/>{fractional.format(quote.impactPct)}%</dd></div><div><dt>Example fee effect on output</dt><dd>{fractional.format(quote.venueFeeCost)} {quotePair}</dd></div></dl> : <p className="lp-status" role="status">Enter a positive amount up to 1 billion tokens.</p>}
          <LiveQuote />
        </section>
        <section id="launch-opening" className="lp-card">
          <ScrollHeading code="06 · OPENING WINDOW LAB" title="Less of a speed race" note={`A modeled five-minute opening. The illustrative ${CAP/1_000_000}M cap applies to cumulative initial requests by wallet, not to lifetime holdings or people.`}/>
          <div className="lp-form">
            <label>Wallet A initial request<input type="number" min="1" max={30_000_000} value={requestAmount} aria-label="Wallet A initial request" onChange={e=>{setRequestAmount(e.target.value);setCompleted(false);}}/></label>
            <div className="lp-hero-actions"><button className="lp-primary" onClick={()=>{const n=Number(requestAmount);if(!Number.isSafeInteger(n)||n<1||n>30_000_000){setAllocationStatus("Enter a whole number from 1 to 30 million.");setCompleted(false);return;}setSimAmount(n);setCompleted(true);setAllocationStatus("");}}>Close window and simulate <FlaskConical size={17}/></button></div>
          </div>
          {allocationStatus && <p role="status">{allocationStatus}</p>}
          <p className="lp-small">25M tokens are available in this example. The batch includes a second request by Wallet A, an eligible Wallet B, an ineligible Wallet C, and a late Wallet D. Oversubscription is allocated pro rata after closing.</p>
          {completed && <div className="lp-mini" aria-live="polite">
            <h3>Simulation result</h3><ul>{sim.allocations.map(r=><li key={r.wallet}>Wallet {r.wallet[0]} · {num.format(r.amount)} accepted <span>{num.format(r.allocated)} allocated</span></li>)}</ul>
            <ul>{sim.denied.map((r,i)=><li key={i}>Wallet {r.wallet[0]} <span>{r.reason}</span></li>)}</ul>
            <p>{num.format(sim.unallocated)} tokens left over (includes rounding).</p>
          </div>}
          <p className="lp-small">No token-holder check, smart contract, wallet identity guarantee, bot detection, or transfer limit is active in this preview.</p>
        </section>
      </div>
    </div>
  </main>;
}

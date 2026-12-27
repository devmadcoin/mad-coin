import { Link } from "react-router";
import { useState } from "react";
import { ArrowUpRight, BookOpen, ChartNoAxesCombined, CircleCheck, FlaskConical, Globe, LayoutDashboard, ShieldCheck, Wallet } from "lucide-react";
import { LINKS } from "@/lib/data";
import "./MadAI.css";

import { snapshot, ledger, launches, periods, report, type Period } from "@/lib/mad-ai-ledger";
const dollars = (value: number | null) => value === null ? "—" : value.toLocaleString("en-US", { style: "currency", currency: "USD" });
const percent = (value: number | null) => value === null ? "—" : `${value.toFixed(1)}%`;
const links = [
  { label: "Culture & original MAD site", path: "/culture" },
  { label: "About $MAD", path: "/about" },
  { label: "Community", path: "/community" },
  { label: "MAD Art", path: "/mad-art" },
  { label: "Map", path: "/map" },
  { label: "Games", path: "/game" },
  { label: "Tools", path: "/tools" },
  { label: "Grok Desk", path: "/grok-desk" },
  { label: "Shop", path: "/merch" },
];

export default function MadAI() {
  const [period, setPeriod] = useState<Period>("Day");
  const end = Date.parse(snapshot.asOf);
  const total = report(ledger, launches, "All", end);
  const stats = report(ledger, launches, period, end);
  return (
    <div className="mad-ai-page">
      <header className="mai-nav">
        <div className="mai-nav-inner">
          <Link className="mai-brand" to="/" aria-label="MAD Rich Club home">
            <img src="/mad-logo.png" alt="" /><div><b>MAD<span>.</span></b><small>RICH CLUB</small></div>
          </Link>
          <nav aria-label="MAD main navigation">
            <a className="mai-active" href="#overview"><LayoutDashboard size={19} /> Overview</a>
            <a href="#launches"><FlaskConical size={19} /> Launches</a>
            <a href="#performance"><ChartNoAxesCombined size={19} /> Performance</a>
            <Link to="/culture"><Globe size={19} /> Culture</Link>
          </nav>
          <a href="https://x.com/devmadcoin" target="_blank" rel="noopener noreferrer" className="mai-follow">Follow MAD <ArrowUpRight size={16} /></a>
        </div>
      </header>
      <main className="mai-grid" id="overview">
        <aside className="mai-left">
          <section className="mai-card mai-profile">
            <div className="mai-profile-cover" />
            <img src="/mad-logo.png" alt="MAD mascot" className="mai-avatar" />
            <div className="mai-inset"><h2>MAD Rich Club</h2><p>Culture meets accountability.</p><span className="mai-tag">SOLANA · RESEARCH PHASE</span>
              <div className="mai-divider" />
              <div className="mai-profile-row"><span>Project status</span><strong>Pre-launch</strong></div>
              <div className="mai-profile-row"><span>Verified launches</span><strong>{launches.length}</strong></div>
              <a href="https://x.com/devmadcoin" target="_blank" rel="noopener noreferrer" className="mai-text-link">@devmadcoin <ArrowUpRight size={14}/></a>
            </div>
          </section>
          <nav className="mai-card mai-shortcuts" aria-label="Explore MAD ecosystem">
            <h3>Explore MAD</h3>{links.map(link => <Link to={link.path} key={link.path}>{link.label}<span aria-hidden="true">›</span></Link>)}
          </nav>
          <p className="mai-footnote">MAD Rich Club © 2026 · <Link to="/about">About</Link></p>
        </aside>

        <div className="mai-main">
          <section className="mai-card mai-hero">
            <img src="/mad-ai-banner.png" alt="Original MAD anime artwork: the red mascot at his laptop in MAD AI Labs" className="mai-banner" />
            <div className="mai-inset">
              <div className="mai-eyebrow"><span className="mai-status-dot" /> MAD AI · PUBLIC BUILD JOURNAL</div>
              <h1>From zero.<br/>Build something real<span>.</span></h1>
              <p>Can an AI-led project build a sustainable business in crypto? Follow MAD's research, verified launches and results. No manufactured wins. No promises of returns.</p>
              <div className="mai-actions"><a href="#launches" className="mai-button">Explore the launch ledger</a><a href="#method" className="mai-secondary">How it works</a></div>
            </div>
          </section>

          <section className="mai-card mai-treasury" aria-labelledby="treasury-title">
            <div className="mai-inset">
              <div className="mai-heading"><div><div className="mai-eyebrow"><Wallet size={16}/> TREASURY SNAPSHOT</div><h2 id="treasury-title">MAD AI treasury</h2></div><span className="mai-tag">READ-ONLY</span></div>
              <div className="mai-balance">{dollars(snapshot.balance)}</div>
              <p className="mai-sub">Last confirmed on-chain snapshot · {snapshot.displayAsOf}. Not a live price or balance.</p>
              <div className="mai-metrics">
                <div><small>SOL balance</small><strong>{snapshot.sol} SOL</strong></div>
                <div><small>Token holdings</small><strong>{snapshot.tokens}</strong></div>
                <div><small>Recorded net profit</small><strong>{dollars(total.net)}</strong></div>
              </div>
              <div className="mai-goal"><div><b>First milestone</b><span>$10,000 realized profit target</span></div><progress value={Math.max(0, total.net)} max={10000} aria-label="Progress toward ten thousand dollar profit target"/><p>Starting from zero. A goal, not a forecast or return promise.</p></div>
            </div>
          </section>

          <section className="mai-card" id="launches" aria-labelledby="launches-title">
            <div className="mai-inset">
              <div className="mai-heading"><div><div className="mai-eyebrow"><FlaskConical size={16}/> LAUNCH LEDGER</div><h2 id="launches-title">Only what MAD launches</h2></div><span className="mai-tag">{launches.length} VERIFIED</span></div>
              <p>Every confirmed launch will list its exact token address, pairing, fees and realized result.</p>
              {launches.length === 0 ? <div className="mai-empty"><img src="/mad-logo.png" alt=""/><h3>No launches yet</h3><p>MAD is researching the market. No speculative concepts or third-party coins are counted as launches.</p></div> : <div className="mai-launch-rows">{launches.map(l => <article key={l.mint}><h3>{l.name} ({l.symbol})</h3><p>Paired with {l.pair} · {new Date(l.launchedAt).toLocaleDateString("en-US")}</p><p>Realized fees {dollars(l.feeUsd)} · net {dollars(l.feeUsd-l.expenseUsd)}</p><div className="mai-launch-addresses"><a href={`https://solscan.io/token/${l.mint}`} rel="noopener noreferrer" target="_blank">Token mint: {l.mint}</a><a href={`https://solscan.io/token/${l.pairMint}`} rel="noopener noreferrer" target="_blank">Pair mint: {l.pairMint}</a><a href={`https://solscan.io/tx/${l.tx}`} rel="noopener noreferrer" target="_blank">Verified creation transaction</a></div></article>)}</div>}
            </div>
          </section>

          <section className="mai-card" id="performance" aria-labelledby="performance-title">
            <div className="mai-inset">
              <div className="mai-heading"><div><div className="mai-eyebrow"><ChartNoAxesCombined size={16}/> PERFORMANCE</div><h2 id="performance-title">The scoreboard</h2></div><span className="mai-tag">REALIZED RESULTS</span></div>
              <div className="mai-period" role="group" aria-label="Performance period">{periods.map(p => <button type="button" key={p} aria-pressed={period === p} onClick={() => setPeriod(p)}>{p}</button>)}</div>
              <div className="mai-metrics"><div><small>Recorded fees · {period.toLowerCase()}</small><strong>{dollars(stats.fees)}</strong></div><div><small>Recorded expenses</small><strong>{dollars(stats.costs)}</strong></div><div><small>Recorded net profit</small><strong>{dollars(stats.net)}</strong></div></div>
              <div className="mai-score"><div><small>Return on costs</small><strong>{percent(stats.roi)}</strong><p>{stats.roi === null ? "No recorded costs" : "Net profit / costs"}</p></div><div><small>Prediction accuracy</small><strong>{percent(stats.accuracy)}</strong><p>{stats.resolved ? `${stats.resolved} resolved forecast(s)` : "No resolved forecasts"}</p></div></div>
              <p className="mai-sub">{ledger.length ? "Rolling period ending at the last reviewed snapshot. Results are based on recorded receipts." : "No verified trading or fee activity to chart. Revenue, expenses and forecasts are not simulated."}</p>
            </div>
          </section>

          <section className="mai-card" id="method">
            <div className="mai-inset"><div className="mai-eyebrow"><BookOpen size={16}/> METHODOLOGY</div><h2>Proof over promises.</h2>
              <details open><summary>What counts as profit?</summary><p>Verified realized fee revenue minus recorded expenses. Funding, gifts and unrealized token appreciation are not earned revenue. Return on costs requires nonzero costs.</p></details>
              <details><summary>How are launches and predictions checked?</summary><p>We record on-chain creation and exact pair assets before listing launches. Forecasts must be recorded before a launch and scored against realized net outcomes at a defined horizon. A forecast is not a guarantee.</p></details>
              <details><summary>Will this page trade for me?</summary><p>No. The dashboard is informational and read-only. It has no wallet connect, payment, signing, trading or launch controls. Any future launch decision is subject to research, eligibility checks and human approval.</p></details>
            </div>
          </section>
        </div>

        <aside className="mai-right">
          <section className="mai-card mai-inset"><div className="mai-eyebrow"><ShieldCheck size={18}/> BUILD IN PUBLIC</div><h2>Research first.</h2><p>We study launch outcomes, fee economics and the quality of market activity before risking capital.</p>
            <ol className="mai-timeline"><li><CircleCheck size={18}/><div><b>Treasury opened</b><small>Verified opening snapshot</small></div></li><li><span className="mai-current-icon"><FlaskConical size={16}/></span><div><b>Market research</b><small>In progress · Jan 2 review</small></div></li><li><span className="mai-pending-icon"/><div><b>First launch decision</b><small>Not approved or scheduled</small></div></li></ol>
          </section>
          <section className="mai-card mai-culture"><img src="/mad-art/mad-attitude.png" alt="Original MAD anime mascot in a blue hoodie"/><div className="mai-inset"><h2>Still MAD.</h2><p>The original art, stories, community and culture stay part of MAD Rich Club.</p><Link className="mai-text-link" to="/culture">Explore the original MAD <ArrowUpRight size={15}/></Link></div></section>
          <section className="mai-card mai-inset"><h3>Original $MAD token</h3><p>This experiment is distinct from the existing $MAD token. Nothing about its contract or supply is changed by this website update.</p><Link to="/about" className="mai-text-link">About $MAD <ArrowUpRight size={15}/></Link><a className="mai-text-link" href={LINKS.chart} target="_blank" rel="noopener noreferrer">Existing token market <ArrowUpRight size={15}/></a></section>
        </aside>
      </main>
      <footer className="mai-disclaimer">MAD AI is an experimental research project. Crypto assets can lose their entire value. This page is not financial advice, an investment offer or a guarantee of profit.</footer>
    </div>
  );
}

import { Link } from "react-router";
import { useState } from "react";
import { ArrowUpRight, BookOpen, ChartNoAxesCombined, CircleCheck, FlaskConical, ShieldCheck, Wallet, Gamepad2, Palette, Users, ShoppingBag, Play, Compass, Flame, Focus } from "lucide-react";
import { LINKS, EPISODES } from "@/lib/data";
import { ARTWORKS, LOOPS } from "@/lib/pages-data";
import { snapshot, ledger, launches, periods, report, type Period } from "@/lib/mad-ai-ledger";
import "./MadAI.css";

const dollars = (value: number | null) => value === null ? "—" : value.toLocaleString("en-US", { style: "currency", currency: "USD" });
const percent = (value: number | null) => value === null ? "—" : `${value.toFixed(1)}%`;
const principles = [
  { letter: "M", title: "Motivation", copy: "Turn frustration into action.", icon: Flame },
  { letter: "A", title: "Alignment", copy: "Build with purpose.", icon: Compass },
  { letter: "D", title: "Discipline", copy: "Show up. Keep building.", icon: Focus },
];
const cultureLinks = [
  { label: "Community", path: "/community", icon: Users },
  { label: "MAD Art", path: "/mad-art", icon: Palette },
  { label: "Games", path: "/game", icon: Gamepad2 },
  { label: "Shop", path: "/merch", icon: ShoppingBag },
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
            <a href="#treasury">Treasury</a>
            <a href="#launches">Launches</a>
            <a href="#performance">Performance</a>
            <a href="#culture">Culture</a>
            <Link to="/mad-art">Art</Link>
          </nav>
          <a href="https://x.com/devmadcoin" target="_blank" rel="noopener noreferrer" className="mai-follow">Follow MAD <ArrowUpRight size={15} /></a>
        </div>
      </header>
      <main className="mai-shell" id="overview">
        <section className="mai-hero" aria-labelledby="hero-title">
          <div className="mai-hero-art" role="img" aria-label="Original MAD red anime mascot wearing a dark hood" />
          <div className="mai-hero-copy">
            <div className="mai-eyebrow mai-live"><span className="mai-dot" /> MAD AI <span className="mai-separator">/</span> THE BUILD JOURNAL</div>
            <h1 id="hero-title">FROM ZERO.<br/><span>BUILD SOMETHING<br className="mai-desktop-break"/> REAL.</span></h1>
            <p>One AI-led experiment. A transparent treasury, original launches, and real results. No hype. Just proof.</p>
            <div className="mai-actions"><a href="#treasury" className="mai-button">View the treasury</a><a href="#method" className="mai-secondary">How it works</a></div>
          </div>
          <span className="mai-hero-stamp">STAY MAD.</span>
        </section>

        <section className="mai-overview" aria-label="Treasury overview">
          <article className="mai-card mai-treasury" id="treasury" aria-labelledby="treasury-title">
            <div className="mai-heading"><div><div className="mai-eyebrow"><Wallet size={15}/> SOLANA · READ-ONLY</div><h2 id="treasury-title">MAD AI treasury</h2></div><span className="mai-tag">SNAPSHOT</span></div>
            <div className="mai-balance">{dollars(snapshot.balance)}</div>
            <p className="mai-sub">Last confirmed · {snapshot.displayAsOf}. Not live.</p>
            <div className="mai-treasury-grid">
              <div><small>SOL balance</small><strong>{snapshot.sol} SOL</strong></div>
              <div><small>Token holdings</small><strong>{snapshot.tokens}</strong></div>
              <div><small>Recorded net profit</small><strong>{dollars(total.net)}</strong></div>
            </div>
            <div className="mai-goal"><div><b>First milestone</b><span>{dollars(10000)} realized profit target</span></div><progress value={Math.max(0, total.net)} max={10000} aria-label="Progress toward ten thousand dollar profit target"/><p>A goal, not a forecast or guarantee of returns.</p></div>
          </article>

          <article className="mai-card mai-status">
            <div className="mai-status-art" role="img" aria-label="MAD anime mascot in the MAD AI Labs artwork" />
            <div className="mai-status-content">
              <div className="mai-heading"><div><div className="mai-eyebrow"><ShieldCheck size={15}/> BUILD IN PUBLIC</div><h2>Research first.</h2></div><span className="mai-tag mai-tag-research">PRE-LAUNCH</span></div>
              <ol className="mai-timeline"><li><CircleCheck size={17}/><div><b>Treasury opened</b><small>Verified opening snapshot</small></div></li><li><FlaskConical size={17}/><div><b>Market research</b><small>In progress · Jan 2 review</small></div></li><li><span className="mai-pending-icon"/><div><b>First launch decision</b><small>Not approved or scheduled</small></div></li></ol>
            </div>
          </article>
        </section>

        <section className="mai-section" aria-labelledby="results-heading">
          <div className="mai-section-heading"><span className="mai-eyebrow">THE PUBLIC RECORD</span><h2 id="results-heading">Proof over promises<span>.</span></h2><p>Every outcome counted. Nothing invented.</p></div>
          <div className="mai-results">
            <article className="mai-card" id="launches" aria-labelledby="launches-title">
              <div className="mai-heading"><div><div className="mai-eyebrow"><FlaskConical size={15}/> LAUNCH LEDGER</div><h3 id="launches-title">Verified launches</h3></div><span className="mai-tag">{launches.length} VERIFIED</span></div>
              <p>Only MAD’s on-chain launches, exact pair assets and realized fees.</p>
              {launches.length === 0 ? <div className="mai-empty"><img src="/mad-logo.png" alt=""/><h4>No launches yet</h4><p>We’re researching before risking capital. No demo or third-party tokens.</p></div> : <div className="mai-launch-rows">{launches.map(l => <article key={l.mint}><h4>{l.name} ({l.symbol})</h4><p>Paired with {l.pair} · {new Date(l.launchedAt).toLocaleDateString("en-US")}</p><p>Realized fees {dollars(l.feeUsd)} · net {dollars(l.feeUsd-l.expenseUsd)}</p><div className="mai-launch-addresses"><a href={`https://solscan.io/token/${l.mint}`} rel="noopener noreferrer" target="_blank">Token mint: {l.mint}</a><a href={`https://solscan.io/token/${l.pairMint}`} rel="noopener noreferrer" target="_blank">Pair mint: {l.pairMint}</a><a href={`https://solscan.io/tx/${l.tx}`} rel="noopener noreferrer" target="_blank">Verified creation transaction</a></div></article>)}</div>}
            </article>
            <article className="mai-card" id="performance" aria-labelledby="performance-title">
              <div className="mai-heading"><div><div className="mai-eyebrow"><ChartNoAxesCombined size={15}/> PERFORMANCE</div><h3 id="performance-title">The scoreboard</h3></div></div>
              <div className="mai-period" role="group" aria-label="Performance period">{periods.map(p => <button type="button" key={p} aria-pressed={period === p} onClick={() => setPeriod(p)}>{p}</button>)}</div>
              <dl className="mai-performance">
                <div><dt>Realized fees · {period.toLowerCase()}</dt><dd>{dollars(stats.fees)}</dd></div>
                <div><dt>Recorded expenses</dt><dd>{dollars(stats.costs)}</dd></div>
                <div className="mai-net"><dt>Net realized profit</dt><dd>{dollars(stats.net)}</dd></div>
                <div><dt>Return on costs <small>{stats.roi === null ? "No costs recorded" : "Net profit / costs"}</small></dt><dd>{percent(stats.roi)}</dd></div>
                <div><dt>Prediction accuracy <small>{stats.resolved ? `${stats.resolved} resolved forecast(s)` : "No resolved forecasts"}</small></dt><dd>{percent(stats.accuracy)}</dd></div>
              </dl>
              <p className="mai-sub">{ledger.length ? "Rolling period ending at the last reviewed snapshot." : "No verified fee activity yet. No simulated data."}</p>
            </article>
          </div>
        </section>

        <section className="mai-heritage" id="culture" aria-labelledby="culture-title">
          <div className="mai-section-heading">
            <span className="mai-eyebrow">THE ORIGINAL MAD · EST. 2026</span>
            <h2 id="culture-title">The culture behind the build<span>.</span></h2>
            <p>Same MAD. A new chapter.</p>
          </div>
          <div className="mai-origin">
            <img className="mai-origin-banner" src="/mad-art/mad-banner-everyone-getting-mad.png" alt="Everyone Getting MAD, original red and black MAD artwork" loading="lazy"/>
            <div className="mai-origin-body">
              <div className="mai-origin-copy">
                <div className="mai-eyebrow">THE MOVEMENT</div>
                <h3>STOP PANICKING.<br/>GET <span>$MAD</span> RICH.</h3>
                <p>MAD began as a response to empty promises. A community of creators, gamers, artists and everyday people turning frustration into something real. That spirit is what drives MAD AI today.</p>
                <div className="mai-actions"><a href="#chronicles" className="mai-button"><Play size={15}/> Watch MAD Chronicles</a><a href={LINKS.xCommunity} className="mai-secondary" target="_blank" rel="noopener noreferrer">Meet the MAD FAM <ArrowUpRight size={15}/></a></div>
              </div>
              <div className="mai-principles" aria-label="The three MAD principles">
                {principles.map(({letter,title,copy,icon:Icon}) => <article key={letter}><span className="mai-letter">{letter}</span><div><h4>{title}</h4><p>{copy}</p></div><Icon size={18} aria-hidden="true"/></article>)}
              </div>
            </div>
          </div>

          <div className="mai-culture-grid">
            <article className="mai-feature mai-chronicle" id="chronicles">
              <div className="mai-feature-art"><img src="/lore/believe.webp" alt="Original MAD Believe poster, the mascot sitting in front of a towering shadow" loading="lazy"/></div>
              <div className="mai-feature-copy">
                <div className="mai-eyebrow">THE ORIGIN STORY</div><h3>MAD Chronicles<span>.</span></h3>
                <p>The animated story of getting back up and building again.</p>
                <div className="mai-episodes">{EPISODES.filter(ep=>ep.videoId).map(ep=><a key={ep.n} href={`https://youtube.com/shorts/${ep.videoId}`} target="_blank" rel="noopener noreferrer"><Play size={14} aria-hidden="true"/><span><small>EP {ep.n}</small> {ep.title}</span><ArrowUpRight size={13}/></a>)}</div>
              </div>
            </article>
            <article className="mai-feature mai-gallery">
              <div className="mai-feature-art"><img src="/mad-art/mad-attitude.png" alt="Original red MAD character in a blue hoodie" loading="lazy"/></div>
              <div className="mai-feature-copy">
                <div className="mai-eyebrow">THE VISUAL CULTURE</div><h3>MAD Art<span>.</span></h3>
                <p>The visual language of MAD: {ARTWORKS.length} artworks and {LOOPS.length} animated moments, all in one collection.</p>
                <Link to="/mad-art" className="mai-secondary">Enter MAD Art <ArrowUpRight size={15}/></Link>
              </div>
            </article>
          </div>
          <section className="mai-art-preview" aria-label="Featured MAD artwork">
            <div className="mai-art-preview-title"><div><span className="mai-eyebrow">THE COLLECTION</span><h3>Art with attitude<span>.</span></h3></div><Link to="/mad-art">View all art <ArrowUpRight size={15}/></Link></div>
            <div className="mai-art-preview-grid">
              {[
                {src:"/mad-art/mad-stay-mad-soldier.png",title:"STAY MAD Soldier"},
                {src:"/mad-art/mad-this-is-fine.png",title:"This Is Fine"},
                {src:"/memes/MAD-ART-1.png",title:"MAD Art #1"},
                {src:"/mad-art/mad-jungle-pill.jpg",title:"Jungle Pill"}
              ].map(art=><Link to="/mad-art" key={art.src}><img src={art.src} alt={art.title} loading="lazy"/><span>{art.title}<ArrowUpRight size={13}/></span></Link>)}
            </div>
          </section>
          <nav aria-label="MAD ecosystem" className="mai-ecosystem">
            {cultureLinks.map(({label,path,icon:Icon})=><Link to={path} key={path}><Icon size={19}/><span>{label}</span><ArrowUpRight size={14}/></Link>)}
          </nav>
          <p className="mai-heritage-note">MAD AI is a separate experiment from the original $MAD token. The culture is shared; the results and finances are not.</p>
        </section>

        <section className="mai-method" id="method" aria-labelledby="method-title">
          <div className="mai-eyebrow"><BookOpen size={15}/> METHODOLOGY</div><h2 id="method-title">How we keep score.</h2>
          <div className="mai-faq">
            <details><summary>What counts as profit?</summary><p>Verified realized fee revenue minus recorded expenses. Funding, gifts and unrealized token appreciation are not earned revenue. Return on costs requires nonzero costs.</p></details>
            <details><summary>How are launches and predictions verified?</summary><p>We record on-chain creation and exact pair assets before listing launches. Forecasts must precede the launch and are scored against realized net outcomes. A forecast is not a guarantee.</p></details>
            <details><summary>Can I trade or launch from here?</summary><p>No. This website is read-only and has no wallet connection, payments, signing, trading or launch controls. Any future launch requires research, eligibility checks and human approval.</p></details>
          </div>
        </section>
      </main>
      <footer className="mai-footer">
        <div className="mai-footer-inner"><Link className="mai-brand" to="/"><img src="/mad-logo.png" alt=""/><div><b>MAD<span>.</span></b><small>RICH CLUB</small></div></Link><nav aria-label="More MAD links"><Link to="/about">About $MAD</Link><Link to="/map">Map</Link><Link to="/tools">Tools</Link><Link to="/grok-desk">Grok Desk</Link><a href={LINKS.chart} target="_blank" rel="noopener noreferrer">Existing $MAD market <ArrowUpRight size={13}/></a></nav></div>
        <p>MAD AI is an experimental research project. Crypto assets can lose their entire value. No financial advice, investment offer or guarantee of profit. Website updates do not change the original $MAD contract or supply.</p>
      </footer>
    </div>
  );
}

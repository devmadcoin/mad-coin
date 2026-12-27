import { Link } from "react-router";
import { ArrowUpRight, Play, Gamepad2, ShoppingBag, MapPin, Gift, Sparkles, Compass, ShieldCheck, Users, ChartNoAxesCombined, Wrench, BookOpen } from "lucide-react";
import { LINKS, DROP, TALKS, EXCHANGES, STATS, TESTIMONIALS } from "@/lib/data";
import { IMPACT_STATS } from "@/lib/pages-data";
import { useMadPrice, fmtPrice, fmtUsd } from "@/hooks/useMadPrice";

const destinations = [
  {label:"About $MAD",path:"/about",desc:"The origin, token information and market links.",icon:BookOpen},
  {label:"Community",path:"/community",desc:"The FAM, community support and original records.",icon:Users},
  {label:"Games",path:"/game",desc:"The original MAD Roblox experiences.",icon:Gamepad2},
  {label:"Shop",path:"/merch",desc:"Physical drops, stickers and merchandise.",icon:ShoppingBag},
  {label:"Business map",path:"/map",desc:"The original list of businesses accepting MAD.",icon:MapPin},
  {label:"Roadmap",path:"/roadmap",desc:"Original project tracks and historical goals.",icon:Compass},
  {label:"Rewards",path:"/rewards",desc:"Original reward program history and criteria.",icon:Gift},
  {label:"MAD Mind",path:"/mad-mind",desc:"Numerology, archetypes and calculators for fun.",icon:Sparkles},
  {label:"Holder tools",path:"/tools",desc:"Existing token and wallet utilities.",icon:Wrench},
  {label:"Grok Desk",path:"/grok-desk",desc:"Research and market observations.",icon:ChartNoAxesCombined},
];

export default function MadLegacyExperience() {
  const {price,mcap,fdv,volume24h,liquidity,change24h,loading,asOf,stale} = useMadPrice();
  return <section id="movement" className="mai-legacy-experience" aria-labelledby="legacy-heading">
    <div className="mai-section-heading"><span className="mai-eyebrow">THE MOVEMENT / MAD RICH CLUB</span><h2 id="legacy-heading">Welcome to the MAD FAM<span>.</span></h2><p>Creators, gamers, artists and builders. All the original pieces of the MAD world, together in one place.</p></div>
    <div className="mai-legacy-stats" aria-label="Original MAD community figures">{STATS.filter(s=>Number.isFinite(s.value)).map(s=><article key={s.label}><strong>{s.value}{s.suffix}</strong><small>{s.label}</small></article>)}<article><strong>∞</strong><small>Vibes</small></article></div>
    <p className="mai-sub">Figures are from the original site’s community archive, not a live verification or MAD AI performance.</p>
    <div className="mai-destination-grid">{destinations.map(({label,path,desc,icon:Icon})=><Link key={path} to={path}><Icon size={23}/><div><h3>{label}</h3><p>{desc}</p></div><ArrowUpRight size={15}/></Link>)}</div>
    <div className="mai-legacy-media">
      <article id="drop" className="mai-card"><div className="mai-media-art"><img src="/mad-art/mad-attitude.png" alt="MAD mascot" loading="lazy"/><span>LATEST DROP</span></div><div className="mai-media-copy"><div className="mai-eyebrow"><Play size={15}/> MAD GAMING</div><h3>{DROP.title}</h3><p>{DROP.tag} · {DROP.copy}</p><a className="mai-secondary" href={`https://www.youtube.com/watch?v=${DROP.videoId}`} target="_blank" rel="noopener noreferrer">Watch video <ArrowUpRight size={15}/></a></div></article>
      <article id="command" className="mai-card"><div className="mai-media-art"><img src="/mad-art/mad-morning-cereal.jpg" alt="MAD character in a suit" loading="lazy"/><span>MAD TALKS</span></div><div className="mai-media-copy"><div className="mai-eyebrow"><Play size={15}/> THE VOICE</div><h3>{TALKS.title}</h3><p>{TALKS.copy}</p><a className="mai-secondary" href={`https://www.youtube.com/watch?v=${TALKS.videoId}`} target="_blank" rel="noopener noreferrer">Watch MAD Talks <ArrowUpRight size={15}/></a></div></article>
    </div>
    <section id="fam" className="mai-legacy-fam"><div className="mai-art-preview-title"><div><span className="mai-eyebrow">COMMUNITY STORIES</span><h3>Voices of the FAM<span>.</span></h3></div><a href={LINKS.xCommunity} target="_blank" rel="noopener noreferrer">Join the community <ArrowUpRight size={14}/></a></div>
      <p className="mai-sub">Testimonials carried over from the original site. Personal accounts, not guarantees of future results.</p>
      <div className="mai-testimonials-grid">{TESTIMONIALS.map(t=><article key={t.handle} className="mai-testimonial"><div><img src={t.pfp} alt="" loading="lazy"/><div><h4>{t.name}</h4><small>{t.handle}</small></div></div><p>“{t.quote}”</p>{t.proof&&<img className="mai-testimonial-proof" src={t.proof} alt={`Community image from ${t.name}`} loading="lazy"/>}{t.url&&<a href={t.url} target="_blank" rel="noopener noreferrer">Original post <ArrowUpRight size={13}/></a>}</article>)}</div>
    </section>
    <section id="proof" className="mai-legacy-proof"><div className="mai-section-heading"><span className="mai-eyebrow"><ShieldCheck size={15}/> ORIGINAL TOKEN RECORD</span><h2>Built in the open<span>.</span></h2><p>Historical MAD records, separate from the new treasury. Verify the underlying information independently.</p></div><div className="mai-proof-grid"><a href={IMPACT_STATS.onChainProof} target="_blank" rel="noopener noreferrer"><small>Lock reference</small><strong>Streamflow</strong><span>View original on-chain link ↗</span></a><a href={LINKS.lockProof} target="_blank" rel="noopener noreferrer"><small>Token and supply</small><strong>Solscan</strong><span>Check current token record ↗</span></a><Link to="/community"><small>Community support</small><strong>Original records</strong><span>Explore the archive ↗</span></Link><Link to="/rewards"><small>Rewards</small><strong>Program archive</strong><span>Review the original criteria ↗</span></Link></div></section>
    <section className="mai-card mai-original-market" aria-label="Existing MAD market data"><div className="mai-section-heading"><span className="mai-eyebrow">ORIGINAL TOKEN MARKET · DEXSCREENER</span><h2>Market snapshot<span>.</span></h2><p>{loading?"Loading market data…":asOf?`Last fetched ${new Date(asOf).toLocaleString()}${stale?" · stale feed":""}`:"Market feed unavailable. Missing figures are not zero."} · Separate from MAD AI treasury.</p></div>
      <dl>{[
        ["Token price",fmtPrice(price)],["Reported market cap",fmtUsd(mcap)],["Reported FDV",fmtUsd(fdv)],["24h volume",fmtUsd(volume24h)],["Pool liquidity",fmtUsd(liquidity)],["24h change",change24h===null?"—":`${change24h.toFixed(2)}%`]
      ].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><a href={LINKS.chart} target="_blank" rel="noopener noreferrer" className="mai-secondary">View source <ArrowUpRight size={14}/></a></section>
    <section className="mai-market-links"><div><span className="mai-eyebrow">EXISTING $MAD</span><h3>Explore the original token<span>.</span></h3><p>Market links are for research. This website does not execute trades.</p></div><div className="mai-exchange-grid">{EXCHANGES.map(ex=><a key={ex.name} href={ex.url} target="_blank" rel="noopener noreferrer"><img src={ex.img} alt="" loading="lazy"/>{ex.name}<ArrowUpRight size={13}/></a>)}</div></section>
    <section className="mai-art-submit"><div><p className="mai-eyebrow">STAY MAD</p><h2>Build with us<span>.</span></h2><p>Motivation. Alignment. Discipline. Stay connected with the MAD FAM.</p></div><a className="mai-button" href={LINKS.xCommunity} target="_blank" rel="noopener noreferrer">Join the community <ArrowUpRight size={15}/></a></section>
  </section>;
}

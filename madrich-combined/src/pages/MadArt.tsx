import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowUpRight, Download, Film, Grid2X2, Play, X } from "lucide-react";
import { ARTWORKS, LOOPS } from "@/lib/pages-data";
import "./MadAI.css";

type Art = { src: string; title: string; tag: string; motion?: boolean };
const motion: Art[] = LOOPS.map(loop => ({ src: loop.src, title: loop.label, tag: "Motion", motion: true }));
const categories = ["All artwork", "Character", "Meme", "Digital", "Scene", "Community", "Milestone", "Motion"];
const featured = ARTWORKS.find(art => art.src === "/mad-art/mad-banner-everyone-getting-mad.png");

export default function MadArt() {
  const [category, setCategory] = useState("All artwork");
  const [selected, setSelected] = useState<Art | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const visible: Art[] = category === "Motion" ? motion : category === "All artwork" ? ARTWORKS : ARTWORKS.filter(art => art.tag === category);
  const show = (art: Art) => { lastFocus.current = document.activeElement as HTMLElement; setSelected(art); };
  useEffect(() => {
    if (!selected || !dialog.current) return;
    const el = dialog.current;
    el.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { el.close(); document.body.style.overflow = before; lastFocus.current?.focus(); };
  }, [selected]);

  return <div className="mad-ai-page mai-art-page">
    <header className="mai-nav"><div className="mai-nav-inner">
      <Link className="mai-brand" to="/" aria-label="MAD Rich Club home"><img src="/mad-logo.png" alt=""/><div><b>MAD<span>.</span></b><small>RICH CLUB</small></div></Link>
      <nav aria-label="MAD main navigation"><Link to="/#treasury">Treasury</Link><Link to="/#launches">Launches</Link><Link to="/#performance">Performance</Link><Link to="/#culture">Culture</Link><Link to="/mad-art" aria-current="page">Art</Link></nav>
      <a href="https://x.com/devmadcoin" target="_blank" rel="noopener noreferrer" className="mai-follow">Follow MAD <ArrowUpRight size={15}/></a>
    </div></header>
    <main className="mai-shell">
      <section className="mai-art-hero" aria-labelledby="art-heading">
        <div className="mai-art-hero-img"><img src="/mad-art/mad-banner-everyone-getting-mad.png" alt="Everyone Getting MAD, original MAD community banner"/></div>
        <div className="mai-art-hero-copy"><Link to="/#culture" className="mai-art-back"><ArrowLeft size={14}/> Back to culture</Link>
          <p className="mai-eyebrow">MAD RICH CLUB / VISUAL CULTURE</p><h1 id="art-heading">MAD ART<span>.</span></h1>
          <p>Frustration turned into imagination. Discover the characters, memes and moments that give MAD its personality.</p>
          <div className="mai-art-stats"><span><b>{ARTWORKS.length}</b> artworks</span><span><b>{LOOPS.length}</b> animated moments</span><span>One MAD collection</span></div>
          {featured && <button className="mai-secondary" onClick={() => show(featured)}>View featured banner <ArrowUpRight size={14}/></button>}
          <p className="mai-art-credit">Original artwork and community contributions preserved. Featured banner by the $MAD Artist.</p>
        </div>
      </section>
      <section className="mai-art-library" aria-labelledby="collection-title">
        <div className="mai-art-preview-title"><div><span className="mai-eyebrow">EXPLORE THE COLLECTION</span><h2 id="collection-title">A whole MAD world<span>.</span></h2></div><span className="mai-art-count" aria-live="polite">{visible.length} {category === "Motion" ? "clips" : "pieces"}</span></div>
        <div className="mai-art-filters" role="group" aria-label="Filter artworks">{categories.map(cat=><button key={cat} type="button" aria-pressed={category === cat} onClick={() => setCategory(cat)}>{cat === "Motion" ? <Film size={15}/> : cat === "All artwork" ? <Grid2X2 size={15}/> : null}{cat}</button>)}</div>
        <div className="mai-art-grid">{visible.map(art=><article className="mai-art-card" key={art.src}>
          <button type="button" onClick={() => show(art)} className="mai-art-thumb" aria-label={`View ${art.title}`}>
            {art.motion ? <div className="mai-motion-tile"><img src="/mad-logo.png" alt=""/><video src={art.src} muted playsInline preload="metadata" aria-hidden="true"/><span><Play size={22} fill="currentColor"/></span><small>MAD MOTION</small></div> : <img src={art.src} loading="lazy" alt={art.title}/>}
          </button><div className="mai-art-card-copy"><div><span className="mai-eyebrow">{art.tag}</span><h3>{art.title}</h3></div><a href={art.src} download aria-label={`Download ${art.title}`} title="Download"><Download size={19}/></a></div>
        </article>)}</div>
      </section>
      <section className="mai-art-submit"><div><p className="mai-eyebrow">THE MAD FAM</p><h2>Make it MAD<span>.</span></h2><p>Share your art with the community on X. Keep creating, keep building.</p></div><a className="mai-button" href="https://x.com/devmadcoin" target="_blank" rel="noopener noreferrer">Share with MAD <ArrowUpRight size={15}/></a></section>
    </main>
    <footer className="mai-footer"><div className="mai-footer-inner"><Link className="mai-brand" to="/"><img src="/mad-logo.png" alt=""/><div><b>MAD<span>.</span></b><small>RICH CLUB</small></div></Link><nav aria-label="More MAD links"><Link to="/#culture">Culture</Link><Link to="/community">Community</Link><Link to="/merch">Shop</Link><Link to="/">MAD AI</Link></nav></div><p>Art and community are part of MAD’s identity. MAD AI’s financial experiment is separate from the existing $MAD token.</p></footer>
    <dialog ref={dialog} className="mai-art-dialog" onCancel={(e) => { e.preventDefault(); setSelected(null); }} onClick={(e) => { if(e.target === e.currentTarget) setSelected(null); }} aria-label={selected?.title || "Artwork preview"}>{selected && <div className="mai-art-dialog-inner"><div className="mai-art-dialog-top"><div><span className="mai-eyebrow">{selected.tag}</span><h2>{selected.title}</h2></div><button type="button" onClick={() => setSelected(null)} aria-label="Close artwork" autoFocus><X size={24}/></button></div>
      {selected.motion ? <video src={selected.src} controls muted playsInline preload="metadata" autoPlay loop/> : <img src={selected.src} alt={selected.title}/>}
      <a href={selected.src} download className="mai-secondary"><Download size={16}/> Download</a></div>}</dialog>
  </div>;
}

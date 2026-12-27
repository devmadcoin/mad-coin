import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { PAGE_LINKS } from "@/lib/pages-data";

export default function MadSiteNav() {
  const { pathname, hash } = useLocation();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if(menu.current) menu.current.open = false; }, [pathname, hash]);
  return <header className="mai-nav"><div className="mai-nav-inner">
    <Link className="mai-brand" to="/" aria-label="MAD Rich Club home"><img src="/mad-logo.png" alt=""/><div><b>MAD<span>.</span></b><small>RICH CLUB</small></div></Link>
    <nav aria-label="MAD main navigation">
      <Link to="/#treasury">Treasury</Link><Link to="/#launches">Launches</Link><Link to="/#performance">Performance</Link><Link to="/#culture">Culture</Link><Link to="/mad-art" aria-current={pathname==="/mad-art"?"page":undefined}>Art</Link>
    </nav>
    <div className="mai-nav-actions">
      <details className="mai-explore-menu" ref={menu}><summary>Explore <ChevronDown size={15}/></summary><div className="mai-explore-dropdown">{PAGE_LINKS.filter(x=>!["/","/#culture","/mad-art"].includes(x.href)).map(link=><Link key={link.href} to={link.href} aria-current={pathname===link.href?"page":undefined} onClick={()=>{if(menu.current) menu.current.open=false;}}>{link.label}<ArrowUpRight size={13}/></Link>)}<Link to="/#drop">Videos <ArrowUpRight size={13}/></Link><Link to="/#command">MAD Talks <ArrowUpRight size={13}/></Link></div></details>
      <a href="https://x.com/devmadcoin" target="_blank" rel="noopener noreferrer" className="mai-follow">Follow MAD <ArrowUpRight size={15}/></a>
    </div></div></header>;
}

import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { PAGE_LINKS } from "@/lib/pages-data";
import { LINKS } from "@/lib/data";

export default function MadSiteFooter() {
  return <footer className="mai-footer">
    <div className="mai-footer-inner"><Link className="mai-brand" to="/"><img src="/mad-logo.png" alt=""/><div><b>MAD<span>.</span></b><small>RICH CLUB</small></div></Link><nav aria-label="More MAD links">{PAGE_LINKS.map(link=><Link key={link.href} to={link.href}>{link.label}</Link>)}<a href={LINKS.chart} target="_blank" rel="noopener noreferrer">Existing $MAD market <ArrowUpRight size={13}/></a></nav></div>
    <p>© 2026 MAD Rich Club · Stay MAD. MAD AI is an experimental research project, separate from the original $MAD entertainment token. Crypto assets can lose their entire value. No investment offer, financial advice or guarantee of profit. Website changes do not change the original token or supply.</p>
  </footer>;
}

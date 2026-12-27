import { Routes, Route, Navigate, useLocation } from "react-router";
import { useEffect } from "react";
import MadSiteNav from "@/components/MadSiteNav";
import MadSiteFooter from "@/components/MadSiteFooter";
import MadMind from "@/pages/MadMind";
import Roadmap from "@/pages/Roadmap";
import Rewards from "@/pages/Rewards";
import MadAI from "@/pages/MadAI";
import About from "@/pages/About";
import Community from "@/pages/Community";
import Game from "@/pages/Game";
import MadArt from "@/pages/MadArt";
import MapPage from "@/pages/Map";
import Merch from "@/pages/Merch";
import Tools from "@/pages/Tools";
import GrokDesk from "@/pages/GrokDesk";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start", behavior: "auto" });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [pathname, hash]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const standalone = ["/about", "/community", "/map", "/game", "/merch", "/tools", "/grok-desk", "/mad-mind", "/roadmap", "/rewards"].includes(pathname.toLowerCase().replace(/\/$/, ""));
  return (
    <div className={standalone ? "mad-ai-page mai-legacy-page" : undefined}>
      {standalone && <MadSiteNav />}
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<MadAI />} />
        <Route path="/ai" element={<MadAI />} />
        <Route path="/culture" element={<Navigate to="/#culture" replace />} />
        <Route path="/about" element={<About />} />
        <Route path="/community" element={<Community />} />
        <Route path="/mad-art" element={<MadArt />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/game" element={<Game />} />
        <Route path="/merch" element={<Merch />} />
        <Route path="/tools" element={<Tools />} />
        <Route path="/grok-desk" element={<GrokDesk />} />
        <Route path="/mad-mind" element={<MadMind />} />
        <Route path="/roadmap" element={<Roadmap />} />
        <Route path="/fuel" element={<Navigate to="/rewards" replace />} />
        <Route path="/rewards" element={<Rewards />} />
        <Route path="/journal" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {standalone && <MadSiteFooter />}
    </div>
  );
}

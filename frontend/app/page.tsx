import "./brand-fonts.css";
import "./_landing/landing.css";
import { hand } from "./_landing/handFont";
import { Hero } from "./_landing/Hero";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { StatementWheel } from "@/components/landing/problem/StatementWheel";
import { Journey } from "@/components/landing/journey/Journey";
import { JourneyTitle } from "@/components/landing/journey/JourneyTitle";
import { Faq } from "@/components/landing/faq/Faq";
import { Footer } from "@/components/landing/footer/Footer";
import { SquircleFallback } from "@/components/landing/SquircleFallback";
import { preload } from "react-dom";
import { PORTRAIT_URL } from "./_landing/content";

export default function Home() {
  // the title face is self-hosted and fetched with the HTML, so the hero never waits on another server (brand-fonts.css)
  preload("/fonts/Satoshi-Variable.woff2", { as: "font", type: "font/woff2", crossOrigin: "" });
  preload(PORTRAIT_URL, { as: "image", fetchPriority: "high" });
  return (
    <SmoothScroll>
      <main className={`lp ${hand.variable} min-h-screen`}>
        {/* the light page is one sheet with rounded bottom corners; the dark FAQ and footer follow under it (footer/footer.css) */}
        <div className="lp-sheet">
          <Hero />
          <StatementWheel />
          <JourneyTitle />
          <Journey />
        </div>
        <Faq />
        <Footer />
        <SquircleFallback />
      </main>
    </SmoothScroll>
  );
}

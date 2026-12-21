import "./brand-fonts.css";
import "./_landing/landing.css";
import { hand } from "./_landing/handFont";
import { Hero } from "./_landing/Hero";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { StatementWheel } from "@/components/landing/problem/StatementWheel";
import { Journey } from "@/components/landing/journey/Journey";
import { JourneyTitle } from "@/components/landing/journey/JourneyTitle";
import { Footer } from "@/components/landing/footer/Footer";
import { SquircleFallback } from "@/components/landing/SquircleFallback";

export default function Home() {
  return (
    <SmoothScroll>
      <main className={`lp ${hand.variable} min-h-screen`}>
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,401&display=swap" precedence="default" />
        {/* the light page is one sheet that lifts off the dark footer waiting underneath (footer/footer.css) */}
        <div className="lp-sheet">
          <Hero />
          <StatementWheel />
          <JourneyTitle />
          <Journey />
        </div>
        <Footer />
        <SquircleFallback />
      </main>
    </SmoothScroll>
  );
}

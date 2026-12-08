import "./brand-fonts.css";
import "./_landing/landing.css";
import { hand } from "./_landing/handFont";
import { Hero } from "./_landing/Hero";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { StatementWheel } from "@/components/landing/problem/StatementWheel";
import { Journey } from "@/components/landing/journey/Journey";
import { JourneyTitle } from "@/components/landing/journey/JourneyTitle";
import { AgentsStory } from "@/components/landing/agents/AgentsStory";
import { SquircleFallback } from "@/components/landing/SquircleFallback";

export default function Home() {
  return (
    <SmoothScroll>
      <main className={`lp ${hand.variable} min-h-screen`}>
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,401&display=swap" precedence="default" />
        <Hero />
        <StatementWheel />
        <JourneyTitle />
        <Journey />
        <AgentsStory />
        <SquircleFallback />
      </main>
    </SmoothScroll>
  );
}

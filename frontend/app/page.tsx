import "./brand-fonts.css";
import "./_landing/landing.css";
import { hand } from "./_landing/handFont";
import { Hero } from "./_landing/Hero";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { StatementWheel } from "@/components/landing/problem/StatementWheel";

export default function Home() {
  return (
    <SmoothScroll>
      <main className={`lp ${hand.variable} min-h-screen`}>
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,401&display=swap" precedence="default" />
        <Hero />
        <StatementWheel />
      </main>
    </SmoothScroll>
  );
}

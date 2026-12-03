import { notFound } from "next/navigation";
import "../brand-fonts.css";
import "../_landing/landing.css";
import { hand } from "../_landing/handFont";
import { JourneyLab } from "./JourneyLab";
import { SquircleFallback } from "@/components/landing/SquircleFallback";

// Dev-only bench for the four journey cards: any card at any play position, no scrolling needed. Not shipped.
export default async function Page({ searchParams }: { searchParams: Promise<{ card?: string; m?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const sp = await searchParams;
  const card = Math.min(3, Math.max(0, Number(sp.card ?? 0) || 0));
  const m = Math.min(1, Math.max(0, Number(sp.m ?? 1)));
  return (
    <main className={`lp ${hand.variable}`}>
      <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,401&display=swap" precedence="default" />
      <JourneyLab initialCard={card} initialM={Number.isNaN(m) ? 1 : m} />
      <SquircleFallback />
    </main>
  );
}

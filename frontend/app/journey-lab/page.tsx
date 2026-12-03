import { notFound } from "next/navigation";
import "../brand-fonts.css";
import "../_landing/landing.css";
import { hand } from "../_landing/handFont";
import { JourneyLab } from "./JourneyLab";
import { SquircleFallback } from "@/components/landing/SquircleFallback";

// Dev-only bench for the four journey cards: any card at any play position, no scrolling needed. Not shipped.
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className={`lp ${hand.variable}`}>
      <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,401&display=swap" precedence="default" />
      <JourneyLab />
      <SquircleFallback />
    </main>
  );
}

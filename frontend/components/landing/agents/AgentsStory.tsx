"use client";

// "Use it from your AI" (owner, Dec 21, 2026): built the same way as the Recent Work section of the Websual site
// (kapish9741/agency_portfolio, app/_components/RecentWorks.jsx), used with permission. Two giant lines slide in opposite
// directions while you scroll ("Use it —" in ink, "From your AI —" in a dark grey), then the full-screen photo slider
// (GlassCarousel) pins and plays the four slides of one night. Words and photos: content.ts.
import { AX } from "./content";
import { GlassCarousel } from "./GlassCarousel";
import { ScrollVelocityContainer, ScrollVelocityRow } from "./ScrollVelocity";

const dash = (color: string) => (
  <span aria-hidden style={{ display: "inline-block", width: "15vw", height: "7px", backgroundColor: color, margin: "0 4vw", verticalAlign: "middle" }} />
);

export function AgentsStory() {
  return (
    <section className="lp-dark relative flex flex-col items-center justify-center bg-black pt-10 sm:pt-16 md:pt-20 lg:pt-24 xl:pt-30">
      <h2 className="sr-only">{AX.lines.join(" ")}</h2>
      <ScrollVelocityContainer
        aria-hidden
        className="text-8xl font-medium leading-none tracking-tight text-[color:var(--lp-ink)] sm:text-6xl md:text-[10rem] lg:text-[15rem] xl:text-[20rem] 2xl:text-[25rem]"
        style={{ fontFamily: "var(--lp-font-display)" }}
      >
        <ScrollVelocityRow baseVelocity={5} direction={1} scrollDependent>
          {AX.lines[0]}
          {dash("var(--lp-ink)")}
        </ScrollVelocityRow>
        <ScrollVelocityRow baseVelocity={5} direction={-1} scrollDependent className="-mt-2 text-[#292828] sm:-mt-4 md:-mt-8 lg:-mt-12 xl:-mt-16 2xl:-mt-20">
          {AX.lines[1]}
          {dash("#292828")}
        </ScrollVelocityRow>
      </ScrollVelocityContainer>

      <div className="relative w-full">
        <GlassCarousel />
      </div>
    </section>
  );
}

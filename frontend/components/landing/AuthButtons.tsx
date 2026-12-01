"use client";

import { ArrowRight } from "lucide-react";
import { SignInButton, SignUpButton } from "@clerk/nextjs";

// Clerk's buttons need their single child created in the browser. When a server page passes it in,
// Next's dev server hands it over in a form Clerk rejects ("multiple children") and the page crashes.
export function SignUpCta() {
  return (
    <SignUpButton>
      <button className="group text-[13px] font-medium bg-zinc-900 text-white dark:bg-zinc-300 dark:text-zinc-900 px-5 py-2 rounded-full flex items-center gap-1.5 hover:opacity-90 transition-all shadow-sm">
        Get early access
        <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
      </button>
    </SignUpButton>
  );
}

export function SignInCta() {
  return (
    <SignInButton>
      <button className="text-[13px] font-medium text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0d0e] px-5 py-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all">
        Log in
      </button>
    </SignInButton>
  );
}

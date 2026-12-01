"use client";

import * as React from "react";
import Link from "next/link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("CourseAI Frontend Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#1C1C1C] text-[#ECEAE4] flex flex-col items-center justify-center text-center p-6 space-y-5">
      <div className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#D95338]">
        RUNTIME ERROR
      </div>
      <h2 className="font-serif text-3xl text-[#F2F0EB]">
        Something went wrong
      </h2>
      <p className="text-xs font-mono text-[#8E8C86] max-w-md">
        {error.message || "An unexpected frontend error occurred."}
      </p>
      <div className="flex items-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => reset()}
          className="border border-white/30 px-4 py-2 text-[10px] font-mono tracking-[0.14em] uppercase hover:border-white transition-colors"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="bg-[#ECEAE4] text-[#1B1B1B] px-4 py-2 text-[10px] font-mono font-semibold tracking-[0.14em] uppercase hover:bg-white transition-colors"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}

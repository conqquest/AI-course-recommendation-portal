"use client";

import * as React from "react";
import { CourseItem } from "@/types";

interface CourseSpineProps {
  course: CourseItem;
  onClick: () => void;
}

export function CourseSpine({ course, onClick }: CourseSpineProps) {
  const { spine } = course;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Select ${course.title}`}
      className="group relative flex-shrink-0 w-[40px] sm:w-[46px] h-[260px] sm:h-[305px] flex flex-col items-center justify-between py-2.5 px-1 transition-transform duration-200 ease-out hover:-translate-y-2.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D95338] shadow-[0_14px_28px_rgba(0,0,0,0.55)] cursor-pointer overflow-hidden"
      style={{
        backgroundColor: spine.bg,
        color: spine.text,
      }}
    >
      {/* Left 3D edge bevel highlight & right edge crease */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[2px] bg-white/20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-[3px] bg-black/35"
      />

      {/* Subtle texture pattern overlay */}
      {spine.pattern === "halftone" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "radial-gradient(currentColor 1px, transparent 0)",
            backgroundSize: "4px 4px",
          }}
        />
      )}
      {spine.pattern === "stripe" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-9 h-[3px]"
          style={{ backgroundColor: spine.accent }}
        />
      )}
      {spine.pattern === "split" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-1 w-[4px] opacity-80"
          style={{ backgroundColor: spine.accent }}
        />
      )}
      {spine.pattern === "grid" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "100% 10px",
          }}
        />
      )}

      {/* Top Provider Imprint */}
      <div className="relative z-10 w-full flex flex-col items-center border-b border-current/25 pb-1.5">
        <span className="text-[7px] sm:text-[8px] font-mono font-bold tracking-[0.08em] uppercase leading-none text-center truncate max-w-full px-0.5">
          {spine.imprint}
        </span>
      </div>

      {/* Vertical Rotated Title */}
      <div className="relative z-10 flex-1 flex items-center justify-center py-2 overflow-hidden">
        <span
          className="vertical-spine-text font-serif font-bold text-[13px] sm:text-[15px] tracking-[0.04em] leading-none whitespace-nowrap overflow-hidden text-ellipsis max-h-[175px] sm:max-h-[205px]"
          style={{ color: spine.text }}
        >
          {course.title}
        </span>
      </div>

      {/* Bottom Format / Price Stamp */}
      <div className="relative z-10 w-full flex flex-col items-center gap-1 pt-1.5 border-t border-current/25">
        <span
          className="w-5 h-5 rounded-full flex items-center justify-center text-[6px] sm:text-[7px] font-mono font-bold uppercase tracking-tight"
          style={{
            backgroundColor: spine.accent,
            color: "#141414",
          }}
        >
          {course.priceUSD === 0 ? "FREE" : `$${course.priceUSD}`}
        </span>
        <span className="text-[6px] font-mono tracking-widest uppercase opacity-75">
          {course.level.slice(0, 3)}
        </span>
      </div>
    </button>
  );
}

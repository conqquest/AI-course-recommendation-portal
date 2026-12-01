"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { CourseItem } from "@/types";

interface CourseCoverProps {
  course: CourseItem;
  onInspect: () => void;
}

export function CourseCover({ course, onInspect }: CourseCoverProps) {
  const { spine } = course;

  return (
    <motion.div
      key={course.id}
      initial={{ opacity: 0, scale: 0.94, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="relative flex-shrink-0 mx-3 sm:mx-6 w-[170px] sm:w-[205px] h-[255px] sm:h-[305px] flex items-center justify-center"
    >
      {/* Peeking Inner Cassette / Slipcase Sleeve behind right side */}
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-5 sm:translate-x-6 translate-y-1 rotate-[3deg] bg-[#121213] border border-white/15 shadow-[0_20px_40px_rgba(0,0,0,0.8)] flex justify-end overflow-hidden"
      >
        {/* Cassette spool edge / red inner lining like the screenshot */}
        <div className="h-full w-6 sm:w-7 bg-[#242427] border-l border-white/10 flex flex-col items-center justify-between py-4">
          <div className="w-2.5 h-2.5 rounded-full border border-white/25 bg-[#111]" />
          <div className="w-[1px] h-16 bg-white/15" />
          <div className="w-2.5 h-2.5 rounded-full border border-white/25 bg-[#111]" />
        </div>
        <div
          className="h-full w-2 sm:w-2.5"
          style={{ backgroundColor: spine.coverAccent }}
        />
      </div>

      {/* Main Tilted Front VHS Cover */}
      <button
        type="button"
        onClick={onInspect}
        aria-label={`Open details for ${course.title}`}
        className="group relative z-10 w-full h-full -rotate-[4.5deg] hover:-rotate-[2deg] transition-transform duration-200 ease-out shadow-[0_22px_50px_rgba(0,0,0,0.85)] border border-white/20 flex flex-col justify-between p-3 sm:p-3.5 text-left overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D95338]"
        style={{
          backgroundColor: spine.coverBg,
          color: "#F7F5F0",
        }}
      >
        {/* Subtle vintage paper texture overlay */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.45) 0.75px, transparent 0)",
            backgroundSize: "5px 5px",
          }}
        />

        {/* Glossy diagonal sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-10 bg-gradient-to-tr from-black/45 via-transparent to-white/15 opacity-80"
        />

        {/* Top Series & Provider Header */}
        <div className="relative z-10 space-y-1 border-b border-white/25 pb-2">
          <div className="flex items-center justify-between text-[7px] sm:text-[8px] font-mono tracking-[0.16em] uppercase opacity-85">
            <span>{course.provider}</span>
            <span>{course.year}</span>
          </div>
          <div className="font-serif italic text-[11px] sm:text-xs tracking-wide opacity-95">
            {course.subtitle}
          </div>
        </div>

        {/* Center Minimalist Editorial Artwork Frame */}
        <div className="relative z-10 my-2 flex-1 w-full bg-[#111112]/80 border border-white/15 overflow-hidden flex items-center justify-center">
          {/* Dynamic Geometric Archival SVG Composition */}
          <svg
            viewBox="0 0 160 120"
            className="w-full h-full opacity-90"
            aria-hidden="true"
          >
            <defs>
              <pattern
                id={`hatch-${course.id}`}
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="6"
                  stroke={spine.coverAccent}
                  strokeWidth="1"
                  strokeOpacity="0.35"
                />
              </pattern>
            </defs>
            <rect width="160" height="120" fill="#141416" />
            <rect
              width="160"
              height="120"
              fill={`url(#hatch-${course.id})`}
            />
            <circle
              cx="80"
              cy="56"
              r="34"
              fill="none"
              stroke="#ECEAE4"
              strokeWidth="1.2"
              strokeOpacity="0.65"
            />
            <circle
              cx="80"
              cy="56"
              r="21"
              fill={spine.coverAccent}
              fillOpacity="0.85"
            />
            <line
              x1="14"
              y1="96"
              x2="146"
              y2="96"
              stroke="#ECEAE4"
              strokeWidth="0.75"
              strokeOpacity="0.4"
            />
            <text
              x="80"
              y="60"
              textAnchor="middle"
              fill="#141414"
              fontSize="10"
              fontWeight="700"
              fontFamily="monospace"
            >
              {course.track.toUpperCase()}
            </text>
          </svg>

          {/* Round Seal Sticker (like the orange seal on the Throne of Blood cover) */}
          <div
            className="absolute left-2 top-2 w-8 h-8 rounded-full flex flex-col items-center justify-center shadow-md border border-black/20"
            style={{ backgroundColor: "#E27A30", color: "#151412" }}
          >
            <span className="text-[7px] font-mono font-bold leading-none">
              {course.priceUSD === 0 ? "FREE" : `$${course.priceUSD}`}
            </span>
            <span className="text-[6px] font-mono font-semibold leading-none mt-0.5">
              ★{course.rating.toFixed(1)}
            </span>
          </div>

          {/* Hover inspect cue */}
          <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center">
            <span className="border border-white/60 px-2.5 py-1 text-[9px] font-mono tracking-[0.16em] uppercase text-white bg-black/40">
              INSPECT
            </span>
          </div>
        </div>

        {/* Bottom Condensed Display Course Title */}
        <div className="relative z-10 pt-1">
          <div className="text-[7px] font-mono tracking-[0.18em] uppercase opacity-75 mb-0.5 truncate">
            {course.subGroup} · {course.level}
          </div>
          <div className="font-serif font-bold text-base sm:text-lg leading-[1.08] tracking-tight uppercase line-clamp-2 text-[#FAF8F4]">
            {course.title}
          </div>
        </div>
      </button>
    </motion.div>
  );
}

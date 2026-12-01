"use client";

import * as React from "react";
import { CourseItem } from "@/types";
import { GO_API_BASE_URL } from "@/lib/api";
import { X, ArrowUpRight, Terminal, Server } from "lucide-react";

interface CourseModalProps {
  course: CourseItem | null;
  onClose: () => void;
}

export function CourseModal({ course, onClose }: CourseModalProps) {
  if (!course) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={course.title}
    >
      <div
        className="w-full max-w-lg bg-[#1C1C1C] border border-white/25 p-6 sm:p-8 text-[#ECEAE4] space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
          <div>
            <div className="text-[10px] font-mono tracking-[0.18em] uppercase text-[#D95338]">
              {course.subtitle} {course.japaneseTag ? `/ ${course.japaneseTag}` : ""}
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#F5F3EE] mt-1 leading-tight">
              {course.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="border border-white/25 p-1.5 text-[#A6A49E] hover:text-white hover:border-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] font-mono border-b border-white/15 pb-4">
          <div>
            <span className="text-[#8E8C86] block uppercase text-[9px]">Provider</span>
            <span className="text-[#ECEAE4]">{course.provider}</span>
          </div>
          <div>
            <span className="text-[#8E8C86] block uppercase text-[9px]">Duration</span>
            <span className="text-[#ECEAE4]">{course.durationHours} HRS</span>
          </div>
          <div>
            <span className="text-[#8E8C86] block uppercase text-[9px]">Level</span>
            <span className="text-[#ECEAE4]">{course.level}</span>
          </div>
          <div>
            <span className="text-[#8E8C86] block uppercase text-[9px]">Price</span>
            <span className="text-[#D95338]">
              {course.priceUSD === 0 ? "FREE" : `$${course.priceUSD}`}
            </span>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#C8C6C0] leading-relaxed">
          {course.description}
        </p>

        <div className="space-y-2">
          <span className="text-[9px] font-mono tracking-[0.16em] uppercase text-[#8E8C86] block">
            Covered Competencies
          </span>
          <div className="flex flex-wrap gap-1.5">
            {course.skills.map((skill) => (
              <span
                key={skill}
                className="border border-white/20 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-[#ECEAE4]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-[10px] font-mono text-[#8E8C86]">
            ID: {course.id} · ★ {course.rating.toFixed(1)}
          </span>

          <a
            href={course.url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#ECEAE4] text-[#1B1B1B] px-5 py-2 text-[10px] font-mono font-semibold tracking-[0.15em] uppercase hover:bg-white transition-colors"
          >
            <span>Open Provider</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

interface GoApiModalProps {
  open: boolean;
  apiSource: "golang-api" | "preview-fallback";
  onClose: () => void;
  onRetry: () => void;
}

export function GoApiModal({
  open,
  apiSource,
  onClose,
  onRetry,
}: GoApiModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Golang Backend Contract"
    >
      <div
        className="w-full max-w-xl bg-[#1C1C1C] border border-white/25 p-6 sm:p-8 text-[#ECEAE4] space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-4">
          <div className="flex items-center gap-2.5">
            <Server className="h-4 w-4 text-[#D95338]" />
            <div>
              <span className="text-[10px] font-mono tracking-[0.18em] uppercase text-[#D95338] block">
                Golang Integration
              </span>
              <h2 className="font-serif text-2xl text-[#F5F3EE]">
                Frontend → Go API Contract
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="border border-white/25 p-1.5 text-[#A6A49E] hover:text-white hover:border-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-between border border-white/15 bg-[#151515] px-3.5 py-2.5 text-[11px] font-mono">
          <span className="text-[#8E8C86]">Endpoint: {GO_API_BASE_URL}</span>
          <span
            className={
              apiSource === "golang-api"
                ? "text-emerald-400"
                : "text-[#D95338]"
            }
          >
            {apiSource === "golang-api"
              ? "● CONNECTED (LIVE GO)"
              : "○ PREVIEW MODE (GO OFFLINE)"}
          </span>
        </div>

        <div className="space-y-2 text-xs text-[#C8C6C0]">
          <p className="font-mono text-[11px] text-[#ECEAE4] flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5 text-[#D95338]" />
            Expected Endpoints in your Go Server:
          </p>
          <pre className="bg-[#121213] border border-white/15 p-3.5 text-[11px] font-mono text-[#D5D3CD] overflow-x-auto leading-relaxed">
{`GET  /api/courses?track=web   -> []CourseItem
POST /api/recommend           -> []CourseItem

// Configure custom Go URL in .env.local:
NEXT_PUBLIC_GO_API_URL=http://localhost:8080`}
          </pre>
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="border border-white/30 px-4 py-2 text-[10px] font-mono tracking-[0.14em] uppercase hover:border-white hover:text-white transition-colors"
          >
            Test Go Connection
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-[#ECEAE4] text-[#1B1B1B] px-4 py-2 text-[10px] font-mono font-semibold tracking-[0.14em] uppercase hover:bg-white transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { FoodEntry } from "@/types";

const DAILY_GOAL = 2000;
const MACRO_GOALS = { protein: 150, carbs: 200, fat: 65 };

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS; // ≈ 326.7

interface Props {
  entries: FoodEntry[];
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}

export default function CalorieSummary({ entries }: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  const totals = entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein:  acc.protein  + e.protein,
      carbs:    acc.carbs    + e.carbs,
      fat:      acc.fat      + e.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const pct       = Math.min((totals.calories / DAILY_GOAL) * 100, 100);
  const remaining = DAILY_GOAL - totals.calories;
  const over      = remaining < 0;
  const warn      = !over && pct >= 75;

  const ringColor  = over ? "#ef4444" : warn ? "#f59e0b" : "#10b981";
  const ringGlow   = over ? "rgba(239,68,68,0.35)" : warn ? "rgba(245,158,11,0.35)" : "rgba(16,185,129,0.35)";
  const textColor  = over ? "text-red-400" : warn ? "text-amber-400" : "text-emerald-400";
  const bgGlow     = over ? "rgba(239,68,68,0.05)" : warn ? "rgba(245,158,11,0.05)" : "rgba(16,185,129,0.05)";

  const ringOffset = mounted ? CIRCUMFERENCE * (1 - pct / 100) : CIRCUMFERENCE;

  return (
    <div
      className="rounded-2xl border border-gray-800 p-6 mb-6 relative overflow-hidden"
      style={{ background: `radial-gradient(ellipse 120% 80% at 0% 0%, ${bgGlow}, transparent 60%), #111827` }}
    >
      {/* Ring + stats row */}
      <div className="flex items-center gap-5 mb-6">
        {/* Animated SVG ring */}
        <div className="relative shrink-0">
          <svg width="120" height="120" viewBox="0 0 120 120" className="-rotate-90">
            {/* Track */}
            <circle cx="60" cy="60" r={RADIUS} fill="none" stroke="#1f2937" strokeWidth="9" />
            {/* Progress */}
            <circle
              cx="60" cy="60" r={RADIUS}
              fill="none"
              stroke={ringColor}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={ringOffset}
              style={{
                transition: "stroke-dashoffset 1.1s cubic-bezier(0.34, 1.4, 0.64, 1), stroke 0.5s ease",
                filter: `drop-shadow(0 0 7px ${ringGlow})`,
              }}
            />
          </svg>
          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className={`text-xl font-black leading-none tabular-nums ${textColor}`}>
              {Math.round(totals.calories).toLocaleString()}
            </p>
            <p className="text-gray-600 text-xs mt-0.5">kcal</p>
          </div>
        </div>

        {/* Right stats */}
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-0.5">
            Today&apos;s Calories
          </p>
          <p className="text-gray-500 text-xs mb-3">
            Goal{" "}
            <span className="text-gray-300 font-bold">{DAILY_GOAL.toLocaleString()}</span> kcal
          </p>
          <p className={`font-black text-4xl leading-none tracking-tight ${textColor}`}>
            {Math.round(pct)}
            <span className="text-xl">%</span>
          </p>
          <p className="text-xs mt-1.5">
            {over ? (
              <span className="text-red-400 font-medium">
                {Math.abs(Math.round(remaining))} kcal over goal
              </span>
            ) : (
              <span className="text-gray-500">
                <span className="text-gray-300 font-semibold">{Math.round(remaining)}</span> kcal remaining
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Macro bars */}
      <div className="grid grid-cols-3 gap-3">
        <MacroBar
          label="Protein" value={round1(totals.protein)} goal={MACRO_GOALS.protein}
          accentColor="#3b82f6" textClass="text-blue-400" bgClass="bg-blue-500/8"
          borderClass="border-blue-500/15" mounted={mounted} delay={0}
        />
        <MacroBar
          label="Carbs" value={round1(totals.carbs)} goal={MACRO_GOALS.carbs}
          accentColor="#f59e0b" textClass="text-amber-400" bgClass="bg-amber-500/8"
          borderClass="border-amber-500/15" mounted={mounted} delay={80}
        />
        <MacroBar
          label="Fat" value={round1(totals.fat)} goal={MACRO_GOALS.fat}
          accentColor="#f97316" textClass="text-orange-400" bgClass="bg-orange-500/8"
          borderClass="border-orange-500/15" mounted={mounted} delay={160}
        />
      </div>
    </div>
  );
}

function MacroBar({
  label, value, goal, accentColor, textClass, bgClass, borderClass, mounted, delay,
}: {
  label: string; value: number; goal: number;
  accentColor: string; textClass: string; bgClass: string; borderClass: string;
  mounted: boolean; delay: number;
}) {
  const pct = Math.min((value / goal) * 100, 100);

  return (
    <div
      className={`rounded-xl p-3 ${bgClass} border ${borderClass}`}
      style={{
        animation: mounted ? `slide-up 0.4s cubic-bezier(0.22,1,0.36,1) ${delay}ms both` : "none",
      }}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">{label}</p>
      <p className={`text-lg font-bold ${textClass} leading-none mb-2 tabular-nums`}>
        {value}
        <span className="text-gray-600 text-xs font-normal ml-0.5">g</span>
      </p>
      <div className="w-full bg-gray-800/70 rounded-full h-1.5 overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: mounted ? `${pct}%` : "0%",
            background: accentColor,
            boxShadow: pct > 5 ? `0 0 8px ${accentColor}60` : "none",
            transition: `width 1.1s cubic-bezier(0.34, 1.4, 0.64, 1) ${delay}ms`,
          }}
        />
      </div>
      <p className="text-gray-700 text-xs mt-1 tabular-nums">
        {Math.round(pct)}% · {goal}g goal
      </p>
    </div>
  );
}

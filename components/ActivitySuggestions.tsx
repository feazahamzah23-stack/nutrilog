"use client";

import { useEffect, useState } from "react";

interface Props {
  totalCalories: number;
}

const ACTIVITIES = [
  { name: "Running",         emoji: "🏃",  kcalPerMin: 10, color: "text-red-400",    bg: "bg-red-500/10",    border: "border-red-500/20"    },
  { name: "HIIT",            emoji: "💪",  kcalPerMin: 13, color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20" },
  { name: "Jump Rope",       emoji: "🪢",  kcalPerMin: 12, color: "text-pink-400",   bg: "bg-pink-500/10",   border: "border-pink-500/20"   },
  { name: "Cycling",         emoji: "🚴",  kcalPerMin: 8,  color: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/20"   },
  { name: "Swimming",        emoji: "🏊",  kcalPerMin: 9,  color: "text-cyan-400",   bg: "bg-cyan-500/10",   border: "border-cyan-500/20"   },
  { name: "Elliptical",      emoji: "⚙️",  kcalPerMin: 9,  color: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20" },
  { name: "Hiking",          emoji: "🥾",  kcalPerMin: 6,  color: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/20"  },
  { name: "Basketball",      emoji: "🏀",  kcalPerMin: 8,  color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20" },
  { name: "Dancing",         emoji: "💃",  kcalPerMin: 5,  color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20" },
  { name: "Walking",         emoji: "🚶",  kcalPerMin: 4,  color: "text-green-400",  bg: "bg-green-500/10",  border: "border-green-500/20"  },
  { name: "Weight Training", emoji: "🏋️", kcalPerMin: 5,  color: "text-teal-400",   bg: "bg-teal-500/10",   border: "border-teal-500/20"   },
  { name: "Yoga",            emoji: "🧘",  kcalPerMin: 3,  color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" },
];

function formatMins(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default function ActivitySuggestions({ totalCalories }: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 150);
    return () => clearTimeout(t);
  }, []);

  if (totalCalories < 50) return null;

  const cal = Math.round(totalCalories);

  // Sort by time ascending so fastest burns come first
  const sorted = [...ACTIVITIES].sort(
    (a, b) => Math.round(totalCalories / b.kcalPerMin) - Math.round(totalCalories / a.kcalPerMin)
  );

  return (
    <section
      className="mb-6"
      style={{
        animation: mounted ? "slide-up 0.4s cubic-bezier(0.22,1,0.36,1) both" : "none",
      }}
    >
      {/* Header */}
      <div className="flex items-end justify-between mb-3">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
            <span>🔥</span>
            Burn it off
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Minutes of activity to work off your{" "}
            <span className="text-gray-300 font-semibold tabular-nums">
              {cal.toLocaleString()} kcal
            </span>{" "}
            today
          </p>
        </div>
        <p className="text-xs text-gray-700 hidden sm:block">avg 70 kg adult</p>
      </div>

      {/* Activity grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {sorted.map((activity, i) => {
          const mins = Math.round(totalCalories / activity.kcalPerMin);
          const isQuick = mins <= 60;
          return (
            <div
              key={activity.name}
              style={{
                animation: mounted
                  ? `slide-up 0.35s cubic-bezier(0.22,1,0.36,1) ${100 + i * 35}ms both`
                  : "none",
              }}
              className={`${activity.bg} border ${activity.border} rounded-xl p-3 text-center relative overflow-hidden group hover:scale-[1.03] transition-transform duration-200 active:scale-[0.97]`}
            >
              {isQuick && (
                <span className="absolute top-1.5 right-1.5 text-[9px] font-bold text-emerald-400 bg-emerald-500/15 px-1 py-0.5 rounded-full leading-none">
                  Quick
                </span>
              )}
              <div className="text-2xl mb-1.5 select-none">{activity.emoji}</div>
              <p className="text-gray-400 text-xs font-medium mb-1 leading-tight">
                {activity.name}
              </p>
              <p className={`${activity.color} font-black text-sm leading-none tabular-nums`}>
                ~{formatMins(mins)}
              </p>
            </div>
          );
        })}
      </div>

      <p className="text-gray-700 text-xs mt-2.5 text-center leading-relaxed">
        Estimates based on avg. intensity. Actual results vary by weight, age & effort.
      </p>
    </section>
  );
}

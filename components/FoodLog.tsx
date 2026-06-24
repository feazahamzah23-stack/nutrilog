"use client";

import { FoodEntry, MealCategory } from "@/types";

interface Props {
  entries: FoodEntry[];
  onDelete: (id: number) => void;
  loading: boolean;
}

const MEAL_META: Record<MealCategory, { label: string; emoji: string; barColor: string; glowColor: string }> = {
  breakfast: { label: "Breakfast", emoji: "🌅", barColor: "bg-amber-500",  glowColor: "rgba(245,158,11,0.6)"  },
  lunch:     { label: "Lunch",     emoji: "☀️",  barColor: "bg-lime-500",   glowColor: "rgba(132,204,22,0.6)"  },
  dinner:    { label: "Dinner",    emoji: "🌙",  barColor: "bg-violet-500", glowColor: "rgba(139,92,246,0.6)"  },
  snack:     { label: "Snack",     emoji: "🍎",  barColor: "bg-cyan-500",   glowColor: "rgba(6,182,212,0.6)"   },
};

const MEAL_ORDER: MealCategory[] = ["breakfast", "lunch", "dinner", "snack"];

function round1(n: number) {
  return Math.round(n * 10) / 10;
}

export default function FoodLog({ entries, onDelete, loading }: Props) {
  if (loading) {
    return (
      <div className="space-y-2.5">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="rounded-2xl h-16 skeleton-shimmer" />
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="bg-gray-900/60 border border-gray-800 rounded-2xl py-16 text-center">
        <p className="text-5xl mb-3">🍽️</p>
        <p className="text-gray-300 font-bold text-lg">Nothing logged yet</p>
        <p className="text-gray-600 text-sm mt-1">Add your first meal using the tabs above</p>
      </div>
    );
  }

  const groups: {
    category: MealCategory | null;
    label: string;
    emoji: string;
    barColor: string;
    glowColor: string;
    entries: FoodEntry[];
  }[] = [];

  for (const cat of MEAL_ORDER) {
    const catEntries = entries.filter((e) => e.meal_category === cat);
    if (catEntries.length > 0) {
      groups.push({ category: cat, ...MEAL_META[cat], entries: catEntries });
    }
  }

  const uncategorized = entries.filter((e) => !e.meal_category);
  if (uncategorized.length > 0) {
    groups.push({
      category: null, label: "Other", emoji: "🍴",
      barColor: "bg-gray-500", glowColor: "rgba(107,114,128,0.6)",
      entries: uncategorized,
    });
  }

  let cardIdx = 0;

  return (
    <div className="space-y-5">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-500">
        Today&apos;s Log
      </h2>
      {groups.map(({ label, emoji, barColor, glowColor, entries: groupEntries }) => {
        const groupCalories = Math.round(groupEntries.reduce((s, e) => s + e.calories, 0));
        return (
          <div key={label}>
            <div className="flex items-center justify-between mb-2 px-1">
              <div className="flex items-center gap-2">
                <span className="text-sm">{emoji}</span>
                <span className="text-sm font-bold text-gray-300">{label}</span>
                <span className="text-xs text-gray-600">
                  {groupEntries.length} item{groupEntries.length !== 1 ? "s" : ""}
                </span>
              </div>
              <span className="text-sm font-bold text-gray-400 tabular-nums">{groupCalories} kcal</span>
            </div>

            <ul className="space-y-2">
              {groupEntries.map((entry) => {
                const idx = cardIdx++;
                return (
                  <EntryCard
                    key={entry.id}
                    entry={entry}
                    barColor={barColor}
                    glowColor={glowColor}
                    onDelete={onDelete}
                    index={idx}
                  />
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function EntryCard({
  entry, barColor, glowColor, onDelete, index,
}: {
  entry: FoodEntry;
  barColor: string;
  glowColor: string;
  onDelete: (id: number) => void;
  index: number;
}) {
  return (
    <li
      style={{
        animation: `slide-up 0.35s cubic-bezier(0.22,1,0.36,1) ${index * 40}ms both`,
      }}
      className="bg-gray-900/80 border border-gray-800 rounded-2xl flex items-stretch overflow-hidden group hover:border-gray-700/80 transition-all duration-200 hover:shadow-md"
    >
      {/* Left color bar */}
      <div
        className={`w-1 shrink-0 ${barColor}`}
        style={{ boxShadow: `2px 0 8px ${glowColor}` }}
        aria-hidden="true"
      />

      <div className="flex items-center gap-3 flex-1 px-3.5 py-3">
        {/* Calorie badge */}
        <div className="shrink-0 w-12 text-center">
          <p className="text-white font-black text-base leading-none tabular-nums">
            {Math.round(entry.calories)}
          </p>
          <p className="text-gray-600 text-xs mt-0.5">kcal</p>
        </div>

        <div className="w-px h-7 bg-gray-800 shrink-0" />

        {/* Name + serving */}
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold text-sm leading-tight truncate">
            {entry.food_name}
          </p>
          <p className="text-gray-600 text-xs mt-0.5">
            {entry.quantity !== 1 ? `${entry.quantity}× ` : ""}
            {entry.serving_size}
          </p>
        </div>

        {/* Macros */}
        <div className="hidden sm:flex items-center gap-3 shrink-0 text-xs">
          <span className="text-blue-400 font-medium tabular-nums">{round1(entry.protein)}g P</span>
          <span className="text-amber-400 font-medium tabular-nums">{round1(entry.carbs)}g C</span>
          <span className="text-orange-400 font-medium tabular-nums">{round1(entry.fat)}g F</span>
        </div>

        {/* Delete */}
        <button
          onClick={() => onDelete(entry.id)}
          className="shrink-0 text-gray-700 hover:text-red-400 transition-all duration-150 w-7 h-7 flex items-center justify-center rounded-full hover:bg-red-400/10 opacity-0 group-hover:opacity-100 hover:scale-110"
          aria-label={`Remove ${entry.food_name}`}
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
            <path
              d="M2.75 3.75h10.5M6.25 3.75V2.5h3.5v1.25M5.5 13.5h5a1 1 0 001-1V5.25H4.5V12.5a1 1 0 001 1z"
              stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </li>
  );
}

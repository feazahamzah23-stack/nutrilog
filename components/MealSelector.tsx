"use client";

import { MealCategory } from "@/types";

const MEALS: {
  id: MealCategory;
  label: string;
  emoji: string;
  activeClass: string;
  glowColor: string;
}[] = [
  {
    id: "breakfast",
    label: "Breakfast",
    emoji: "🌅",
    activeClass: "bg-amber-500/12 border-amber-500/40 text-amber-300",
    glowColor: "rgba(245,158,11,0.25)",
  },
  {
    id: "lunch",
    label: "Lunch",
    emoji: "☀️",
    activeClass: "bg-lime-500/12 border-lime-500/40 text-lime-300",
    glowColor: "rgba(132,204,22,0.25)",
  },
  {
    id: "dinner",
    label: "Dinner",
    emoji: "🌙",
    activeClass: "bg-violet-500/12 border-violet-500/40 text-violet-300",
    glowColor: "rgba(139,92,246,0.25)",
  },
  {
    id: "snack",
    label: "Snack",
    emoji: "🍎",
    activeClass: "bg-cyan-500/12 border-cyan-500/40 text-cyan-300",
    glowColor: "rgba(6,182,212,0.25)",
  },
];

interface Props {
  selected: MealCategory;
  onChange: (cat: MealCategory) => void;
}

export default function MealSelector({ selected, onChange }: Props) {
  return (
    <div className="grid grid-cols-4 gap-2 mb-4">
      {MEALS.map(({ id, label, emoji, activeClass, glowColor }) => {
        const isActive = selected === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            aria-pressed={isActive}
            style={
              isActive
                ? { boxShadow: `0 0 18px ${glowColor}, 0 2px 8px rgba(0,0,0,0.3)` }
                : undefined
            }
            className={`flex flex-col items-center rounded-xl py-2.5 px-2 text-xs font-semibold transition-all duration-200 border ${
              isActive
                ? `${activeClass} scale-[1.04]`
                : "bg-transparent text-gray-500 border-gray-800 hover:border-gray-700 hover:text-gray-300 hover:scale-[1.02]"
            } active:scale-[0.97]`}
          >
            <span
              className="text-base mb-0.5 transition-transform duration-200"
              style={isActive ? { filter: "drop-shadow(0 0 4px currentColor)" } : undefined}
            >
              {emoji}
            </span>
            {label}
          </button>
        );
      })}
    </div>
  );
}

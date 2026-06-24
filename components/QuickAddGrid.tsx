"use client";

import { useState, useEffect } from "react";
import { Food } from "@/types";
import { FOODS } from "@/data/foods";

interface Props {
  onSelect: (food: Food) => void;
}

const FOOD_EMOJI: Record<string, string> = {
  "chicken-breast":    "🍗",
  "brown-rice":        "🍚",
  "white-rice":        "🍚",
  "egg":               "🥚",
  "banana":            "🍌",
  "apple":             "🍎",
  "oats":              "🥣",
  "salmon":            "🐟",
  "broccoli":          "🥦",
  "sweet-potato":      "🍠",
  "whole-milk":        "🥛",
  "greek-yogurt":      "🫙",
  "almonds":           "🌰",
  "whole-wheat-bread": "🍞",
  "pasta":             "🍝",
  "canned-tuna":       "🐠",
  "orange":            "🍊",
  "avocado":           "🥑",
  "spinach":           "🥬",
  "ground-beef":       "🥩",
  "cheddar-cheese":    "🧀",
  "lentils":           "🫘",
  "quinoa":            "🌾",
  "peanut-butter":     "🥜",
  "carrots":           "🥕",
};

export default function QuickAddGrid({ onSelect }: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 120);
    return () => clearTimeout(t);
  }, []);

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-600 mb-2.5">
        Common Foods
      </p>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
        {FOODS.map((food, i) => (
          <button
            key={food.id}
            onClick={() => onSelect(food)}
            style={{
              animation: mounted
                ? `slide-up 0.38s cubic-bezier(0.22,1,0.36,1) ${i * 22}ms both`
                : "none",
            }}
            className="bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50 hover:border-emerald-500/50 rounded-xl p-3 text-left transition-all duration-200 group hover:scale-[1.04] hover:shadow-lg hover:shadow-emerald-500/5 active:scale-[0.97] flex flex-col"
          >
            <span className="text-2xl mb-2 select-none group-hover:scale-110 transition-transform duration-200 inline-block">
              {FOOD_EMOJI[food.id] ?? "🍴"}
            </span>
            <p className="text-gray-200 text-xs font-semibold leading-tight group-hover:text-emerald-300 transition-colors duration-150 line-clamp-2">
              {food.name}
            </p>
            <p className="text-gray-600 text-xs mt-1 font-medium tabular-nums group-hover:text-emerald-600/80 transition-colors duration-150">
              {food.calories} kcal
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

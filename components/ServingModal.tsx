"use client";

import { useState } from "react";
import { Food, MealCategory } from "@/types";

interface Props {
  food: Food;
  mealCategory: MealCategory;
  onAdd: (food: Food, quantity: number) => void;
  onClose: () => void;
}

const MEAL_LABELS: Record<MealCategory, string> = {
  breakfast: "🌅 Breakfast",
  lunch:     "☀️ Lunch",
  dinner:    "🌙 Dinner",
  snack:     "🍎 Snack",
};

function round1(n: number) {
  return Math.round(n * 10) / 10;
}

export default function ServingModal({ food, mealCategory, onAdd, onClose }: Props) {
  const [qty, setQty] = useState(1);

  const adjust = (delta: number) => {
    setQty((prev) => Math.max(0.5, Math.round((prev + delta) * 2) / 2));
  };

  const totals = {
    calories: food.calories * qty,
    protein:  food.protein  * qty,
    carbs:    food.carbs    * qty,
    fat:      food.fat      * qty,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md bg-gray-900 border border-gray-700/60 rounded-2xl p-6 shadow-2xl animate-bounce-in">
        {/* Header */}
        <div className="flex items-start justify-between mb-1">
          <div className="flex-1 min-w-0 pr-4">
            <h2 className="text-white text-xl font-bold leading-tight">{food.name}</h2>
            <p className="text-gray-500 text-sm mt-0.5">
              {food.servingSize} {food.servingUnit} per serving
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-all duration-150 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-800 hover:scale-110 shrink-0"
            aria-label="Close"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Meal badge */}
        <p className="text-xs text-gray-600 mb-5">
          Adding to{" "}
          <span className="text-gray-400 font-semibold">{MEAL_LABELS[mealCategory]}</span>
        </p>

        {/* Quantity picker */}
        <div className="flex items-center justify-center gap-6 bg-gray-800/50 border border-gray-700/50 rounded-xl p-4 mb-5">
          <button
            onClick={() => adjust(-0.5)}
            disabled={qty <= 0.5}
            className="w-11 h-11 rounded-full bg-gray-700 hover:bg-gray-600 disabled:opacity-25 text-white font-bold text-xl flex items-center justify-center transition-all duration-150 select-none hover:scale-110 active:scale-95"
          >
            −
          </button>
          <div className="text-center">
            <input
              type="number"
              value={qty}
              min={0.5}
              step={0.5}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (!isNaN(v) && v > 0) setQty(v);
              }}
              className="text-white text-3xl font-black text-center w-20 bg-transparent focus:outline-none tabular-nums"
            />
            <p className="text-gray-500 text-xs mt-0.5">servings</p>
          </div>
          <button
            onClick={() => adjust(0.5)}
            className="w-11 h-11 rounded-full bg-gray-700 hover:bg-gray-600 text-white font-bold text-xl flex items-center justify-center transition-all duration-150 select-none hover:scale-110 active:scale-95"
          >
            +
          </button>
        </div>

        {/* Macro preview */}
        <div className="grid grid-cols-4 gap-2 mb-6 text-center">
          <div className="bg-gray-800/50 rounded-xl py-3 border border-gray-700/30">
            <p className="text-white font-black text-lg leading-none tabular-nums">
              {Math.round(totals.calories)}
            </p>
            <p className="text-gray-600 text-xs mt-0.5">kcal</p>
          </div>
          <div className="bg-blue-500/10 rounded-xl py-3 border border-blue-500/15">
            <p className="text-blue-300 font-bold text-lg leading-none tabular-nums">
              {round1(totals.protein)}
            </p>
            <p className="text-gray-600 text-xs mt-0.5">protein</p>
          </div>
          <div className="bg-amber-500/10 rounded-xl py-3 border border-amber-500/15">
            <p className="text-amber-300 font-bold text-lg leading-none tabular-nums">
              {round1(totals.carbs)}
            </p>
            <p className="text-gray-600 text-xs mt-0.5">carbs</p>
          </div>
          <div className="bg-orange-500/10 rounded-xl py-3 border border-orange-500/15">
            <p className="text-orange-300 font-bold text-lg leading-none tabular-nums">
              {round1(totals.fat)}
            </p>
            <p className="text-gray-600 text-xs mt-0.5">fat</p>
          </div>
        </div>

        <button
          onClick={() => onAdd(food, qty)}
          className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl py-3.5 transition-all duration-200 hover:shadow-lg hover:shadow-emerald-500/30 active:scale-[0.98] btn-glow"
        >
          Add {Math.round(totals.calories)} kcal to Log
        </button>
      </div>
    </div>
  );
}

"use client";

import { useState, useRef, useEffect } from "react";
import { Food } from "@/types";
import { FOODS } from "@/data/foods";

interface Props {
  onSelect: (food: Food) => void;
}

export default function FoodSearch({ onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen]   = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const results = query.trim()
    ? FOODS.filter((f) => f.name.toLowerCase().includes(query.toLowerCase())).slice(0, 8)
    : [];

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative mb-4">
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
          </svg>
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search 25 foods…"
          className="w-full bg-gray-800/60 border border-gray-700 rounded-xl pl-11 pr-10 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 focus:bg-gray-800/80 transition-all duration-200"
        />
        {query && (
          <button
            onClick={() => { setQuery(""); setOpen(false); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-700 transition-all duration-150 text-sm"
          >
            ✕
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <ul className="absolute z-20 mt-2 w-full bg-gray-900 border border-gray-700/80 rounded-xl overflow-hidden shadow-2xl animate-scale-in">
          {results.map((food, i) => (
            <li key={food.id}>
              <button
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-800 transition-colors duration-100 text-left group"
                style={{
                  animation: `slide-up 0.2s ease-out ${i * 30}ms both`,
                }}
                onClick={() => {
                  onSelect(food);
                  setQuery("");
                  setOpen(false);
                }}
              >
                <span className="text-white font-medium group-hover:text-emerald-300 transition-colors duration-100">
                  {food.name}
                </span>
                <span className="text-gray-500 text-sm tabular-nums">
                  {food.calories} kcal / {food.servingSize}{food.servingUnit}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

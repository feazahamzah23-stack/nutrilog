"use client";

import { NutritionItem } from "@/types";

interface Props {
  items: NutritionItem[];
  selected: Set<number>;
  onToggle: (index: number) => void;
  onAdd: () => void;
  saving: boolean;
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}

export default function AiResultList({ items, selected, onToggle, onAdd, saving }: Props) {
  const count = selected.size;

  return (
    <div className="space-y-2.5">
      <p className="text-gray-400 text-sm">
        Found{" "}
        <span className="text-emerald-400 font-bold">{items.length}</span>{" "}
        item{items.length !== 1 ? "s" : ""}. Deselect anything you want to skip.
      </p>

      <ul className="space-y-2">
        {items.map((item, i) => {
          const checked = selected.has(i);
          return (
            <li
              key={i}
              style={{
                animation: `slide-up 0.32s cubic-bezier(0.22,1,0.36,1) ${i * 60}ms both`,
              }}
            >
              <label
                className={`flex items-center gap-3 border rounded-xl px-4 py-3 cursor-pointer transition-all duration-200 ${
                  checked
                    ? "bg-emerald-950/40 border-emerald-600/50 shadow-sm shadow-emerald-500/10"
                    : "bg-gray-900/60 border-gray-800 opacity-50 hover:opacity-70"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggle(i)}
                  className="w-4 h-4 accent-emerald-500 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold leading-tight">{item.name}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{item.serving_size}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-white font-bold text-sm tabular-nums">
                    {Math.round(item.calories)} kcal
                  </p>
                  <p className="text-gray-500 text-xs mt-0.5">
                    <span className="text-blue-400">{round1(item.protein)}P</span>
                    {" · "}
                    <span className="text-amber-400">{round1(item.carbs)}C</span>
                    {" · "}
                    <span className="text-orange-400">{round1(item.fat)}F</span>
                  </p>
                </div>
              </label>
            </li>
          );
        })}
      </ul>

      <button
        onClick={onAdd}
        disabled={count === 0 || saving}
        className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-xl py-3.5 transition-all duration-200 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-emerald-500/30 active:scale-[0.98] btn-glow"
      >
        {saving ? (
          <>
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Saving…
          </>
        ) : (
          <>
            <span>✓</span>
            Add {count} item{count !== 1 ? "s" : ""} to Log
          </>
        )}
      </button>
    </div>
  );
}

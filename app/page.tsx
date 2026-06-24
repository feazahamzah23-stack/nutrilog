"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import CalorieSummary from "@/components/CalorieSummary";
import FoodSearch from "@/components/FoodSearch";
import QuickAddGrid from "@/components/QuickAddGrid";
import FoodLog from "@/components/FoodLog";
import ServingModal from "@/components/ServingModal";
import MealSelector from "@/components/MealSelector";
import AiTextInput from "@/components/AiTextInput";
import AiImageInput from "@/components/AiImageInput";
import ActivitySuggestions from "@/components/ActivitySuggestions";
import { Food, FoodEntry, MealCategory, NutritionItem } from "@/types";

type InputMode = "quick" | "describe" | "photo";

const INPUT_TABS: { value: InputMode; label: string; icon: string }[] = [
  { value: "quick",    label: "Quick Add", icon: "⚡" },
  { value: "describe", label: "Describe",  icon: "✨" },
  { value: "photo",    label: "Photo",     icon: "📷" },
];

function todayDate() {
  return new Date().toLocaleDateString("en-CA");
}

function formatDate(d: Date) {
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

interface Toast {
  id: number;
  message: string;
  emoji: string;
}

export default function Home() {
  const [entries, setEntries]             = useState<FoodEntry[]>([]);
  const [selectedFood, setSelectedFood]   = useState<Food | null>(null);
  const [loading, setLoading]             = useState(true);
  const [inputMode, setInputMode]         = useState<InputMode>("quick");
  const [mealCategory, setMealCategory]   = useState<MealCategory>("breakfast");
  const [toast, setToast]                 = useState<Toast | null>(null);
  const toastTimer                        = useRef<ReturnType<typeof setTimeout> | null>(null);
  const today = todayDate();

  const showToast = useCallback((message: string, emoji = "✅") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, emoji });
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const fetchEntries = useCallback(async () => {
    try {
      const res = await fetch(`/api/entries?date=${today}`);
      const data = await res.json();
      setEntries(Array.isArray(data) ? data : []);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  useEffect(() => {
    const h = new Date().getHours();
    if (h < 10)      setMealCategory("breakfast");
    else if (h < 14) setMealCategory("lunch");
    else if (h < 20) setMealCategory("dinner");
    else             setMealCategory("snack");
  }, []);

  const handleAddEntry = async (food: Food, quantity: number) => {
    const body = {
      food_name:     food.name,
      calories:      food.calories * quantity,
      protein:       food.protein  * quantity,
      carbs:         food.carbs    * quantity,
      fat:           food.fat      * quantity,
      serving_size:  `${food.servingSize} ${food.servingUnit}`,
      quantity,
      date:          today,
      meal_category: mealCategory,
    };
    setSelectedFood(null);
    const res = await fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const newEntry = await res.json();
    setEntries((prev) => [...prev, newEntry]);
    showToast(`${food.name} added`, "🍽️");
  };

  const handleAddAiItems = async (items: NutritionItem[]) => {
    const newEntries = await Promise.all(
      items.map((item) =>
        fetch("/api/entries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            food_name:     item.name,
            calories:      item.calories,
            protein:       item.protein,
            carbs:         item.carbs,
            fat:           item.fat,
            serving_size:  item.serving_size,
            quantity:      1,
            date:          today,
            meal_category: mealCategory,
          }),
        }).then((r) => r.json() as Promise<FoodEntry>)
      )
    );
    setEntries((prev) => [...prev, ...newEntries]);
    showToast(`${items.length} item${items.length !== 1 ? "s" : ""} logged`, "✨");
  };

  const handleDelete = async (id: number) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    await fetch(`/api/entries/${id}`, { method: "DELETE" });
  };

  return (
    <main className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 pb-20">

        {/* Header */}
        <header className="pt-8 pb-6 animate-slide-up">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black tracking-tight gradient-text">NutriLog</h1>
              <p className="text-gray-500 text-sm mt-0.5">{formatDate(new Date())}</p>
            </div>
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/25 to-teal-500/15 border border-emerald-500/25 flex items-center justify-center text-xl shadow-lg">
                🥦
              </div>
            </div>
          </div>
        </header>

        {/* Daily summary */}
        <CalorieSummary entries={entries} />

        {/* Logging section */}
        <section
          className="bg-gray-900/70 border border-gray-800 rounded-2xl p-4 mb-6"
          style={{ animation: "slide-up 0.4s cubic-bezier(0.22,1,0.36,1) 120ms both" }}
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-3">
            Log Food
          </p>

          <MealSelector selected={mealCategory} onChange={setMealCategory} />

          {/* Tabs */}
          <div className="flex bg-gray-800/50 rounded-xl p-1 mb-4 gap-1">
            {INPUT_TABS.map(({ value, label, icon }) => (
              <button
                key={value}
                onClick={() => setInputMode(value)}
                className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1 ${
                  inputMode === value
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 shadow-sm"
                    : "text-gray-500 hover:text-gray-300 border border-transparent"
                }`}
              >
                <span>{icon}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Input panel */}
          {inputMode === "quick" && (
            <div className="animate-scale-in">
              <FoodSearch onSelect={setSelectedFood} />
              <QuickAddGrid onSelect={setSelectedFood} />
            </div>
          )}
          {inputMode === "describe" && (
            <div className="animate-scale-in">
              <AiTextInput onAdd={handleAddAiItems} />
            </div>
          )}
          {inputMode === "photo" && (
            <div className="animate-scale-in">
              <AiImageInput onAdd={handleAddAiItems} />
            </div>
          )}
        </section>

        {/* Food log */}
        <div style={{ animation: "slide-up 0.4s cubic-bezier(0.22,1,0.36,1) 200ms both" }}>
          <FoodLog entries={entries} onDelete={handleDelete} loading={loading} />
        </div>

        {/* Activity suggestions */}
        {!loading && (
          <ActivitySuggestions
            totalCalories={entries.reduce((s, e) => s + e.calories, 0)}
          />
        )}
      </div>

      {/* Serving modal */}
      {selectedFood && (
        <ServingModal
          food={selectedFood}
          mealCategory={mealCategory}
          onAdd={handleAddEntry}
          onClose={() => setSelectedFood(null)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div
          key={toast.id}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-toast"
        >
          <div className="flex items-center gap-2.5 bg-gray-800 border border-emerald-500/30 text-white text-sm font-medium px-5 py-3 rounded-2xl shadow-2xl whitespace-nowrap">
            <span className="text-base">{toast.emoji}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </main>
  );
}

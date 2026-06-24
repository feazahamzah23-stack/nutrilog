"use client";

import { useState } from "react";
import { NutritionItem } from "@/types";
import AiResultList from "@/components/AiResultList";

interface Props {
  onAdd: (items: NutritionItem[]) => Promise<void>;
}

export default function AiTextInput({ onAdd }: Props) {
  const [query, setQuery]     = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [results, setResults] = useState<NutritionItem[] | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [saving, setSaving]   = useState(false);

  const analyze = async () => {
    const q = query.trim();
    if (!q || loading) return;
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const res = await fetch("/api/ai/text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      const foods: NutritionItem[] = data.foods ?? [];
      setResults(foods);
      setSelected(new Set(foods.map((_, i) => i)));
    } catch {
      setError("Couldn't analyze your description. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!results || saving) return;
    const items = results.filter((_, i) => selected.has(i));
    if (!items.length) return;
    setSaving(true);
    try {
      await onAdd(items);
      setResults(null);
      setQuery("");
      setSelected(new Set());
      setError(null);
    } catch {
      setError("Failed to save entries. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      <textarea
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); analyze(); }
        }}
        placeholder={`Describe what you ate…\ne.g. "grilled chicken breast with brown rice and steamed broccoli"`}
        rows={3}
        className="w-full bg-gray-900/80 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 transition-all duration-200 resize-none leading-relaxed"
      />

      <button
        onClick={analyze}
        disabled={!query.trim() || loading}
        className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-3 transition-all duration-200 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-emerald-500/25 active:scale-[0.98] btn-glow btn-glow-pulse"
      >
        {loading ? (
          <>
            <ThinkingDots />
            Analyzing…
          </>
        ) : (
          <>
            <span>✨</span>
            Analyze with AI
          </>
        )}
      </button>

      {error && <ErrorBanner message={error} />}

      {results && (
        <div className="animate-scale-in">
          <AiResultList
            items={results}
            selected={selected}
            onToggle={(i) =>
              setSelected((prev) => {
                const next = new Set(prev);
                next.has(i) ? next.delete(i) : next.add(i);
                return next;
              })
            }
            onAdd={handleAdd}
            saving={saving}
          />
        </div>
      )}
    </div>
  );
}

function ThinkingDots() {
  return (
    <span className="flex gap-0.5 items-center h-4">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-white"
          style={{
            animation: `bounce 1s ease-in-out ${i * 160}ms infinite`,
          }}
        />
      ))}
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-5px); opacity: 1; }
        }
      `}</style>
    </span>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm flex items-start gap-2 animate-scale-in">
      <span className="shrink-0 mt-0.5">⚠</span>
      <span>{message}</span>
    </div>
  );
}

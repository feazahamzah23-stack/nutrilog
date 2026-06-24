"use client";

import { useState, useRef, useEffect } from "react";
import { NutritionItem } from "@/types";
import AiResultList from "@/components/AiResultList";
import { ErrorBanner } from "@/components/AiTextInput";

interface Props {
  onAdd: (items: NutritionItem[]) => Promise<void>;
}

export default function AiImageInput({ onAdd }: Props) {
  const [file, setFile]         = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [results, setResults]   = useState<NutritionItem[] | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [saving, setSaving]     = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
  }, [previewUrl]);

  const pickFile = (picked: File) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
    setResults(null);
    setError(null);
    setSelected(new Set());
  };

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setResults(null);
    setError(null);
    setSelected(new Set());
    if (inputRef.current) inputRef.current.value = "";
  };

  const analyze = async () => {
    if (!file || loading) return;
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const form = new FormData();
      form.append("image", file);
      const res = await fetch("/api/ai/image", { method: "POST", body: form });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      const foods: NutritionItem[] = data.foods ?? [];
      setResults(foods);
      setSelected(new Set(foods.map((_, i) => i)));
    } catch {
      setError("Couldn't analyze the photo. Please try a different image.");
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
      clearImage();
    } catch {
      setError("Failed to save entries. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.type.startsWith("image/")) pickFile(dropped);
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/heic"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) pickFile(f); }}
      />

      {!previewUrl ? (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onClick={() => inputRef.current?.click()}
          className={`flex flex-col items-center justify-center gap-3 border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 group ${
            dragging
              ? "border-emerald-400 bg-emerald-500/10 scale-[1.01]"
              : "border-gray-700 hover:border-emerald-600/60 hover:bg-gray-800/30"
          }`}
        >
          <span
            className={`text-5xl transition-transform duration-200 ${dragging ? "scale-125" : "group-hover:scale-110"}`}
          >
            📷
          </span>
          <div>
            <p className={`font-semibold transition-colors duration-150 ${dragging ? "text-emerald-400" : "text-white group-hover:text-emerald-400"}`}>
              {dragging ? "Drop to analyze!" : "Click to upload or drag a photo"}
            </p>
            <p className="text-gray-500 text-sm mt-0.5">JPEG · PNG · WebP — max 10 MB</p>
          </div>
        </div>
      ) : (
        <div className="relative rounded-xl overflow-hidden animate-scale-in">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Meal preview" className="w-full max-h-72 object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
          <button
            onClick={clearImage}
            className="absolute top-2 right-2 bg-gray-900/80 hover:bg-gray-800 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all duration-150 hover:scale-110"
            aria-label="Remove image"
          >
            ✕
          </button>
          <button
            onClick={() => inputRef.current?.click()}
            className="absolute bottom-2 right-2 bg-gray-900/80 hover:bg-gray-800 text-gray-300 hover:text-white text-xs px-3 py-1.5 rounded-lg transition-all duration-150 font-medium"
          >
            Change
          </button>
        </div>
      )}

      <button
        onClick={analyze}
        disabled={!file || loading}
        className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-3 transition-all duration-200 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-emerald-500/25 active:scale-[0.98] btn-glow btn-glow-pulse"
      >
        {loading ? (
          <>
            <svg className="animate-spin w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Analyzing photo…
          </>
        ) : (
          <>
            <span>📷</span>
            Analyze Photo with AI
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

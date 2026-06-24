import { FoodEntry } from "@/types";

interface DbStore {
  entries: FoodEntry[];
  nextId: number;
}

// Use Vercel KV in production; fall back to JSON file locally
const USE_KV = !!process.env.KV_REST_API_URL;

// ─── Vercel KV backend ─────────────────────────────────────────────────────────

const KV_KEY = "nutrilog:store";

async function kvRead(): Promise<DbStore> {
  const { kv } = await import("@vercel/kv");
  return (await kv.get<DbStore>(KV_KEY)) ?? { entries: [], nextId: 1 };
}

async function kvWrite(store: DbStore): Promise<void> {
  const { kv } = await import("@vercel/kv");
  await kv.set(KV_KEY, store);
}

// ─── Local JSON file backend ───────────────────────────────────────────────────

import fs from "fs";
import path from "path";

const DB_PATH = path.join(process.cwd(), "data", "entries.json");

function fileRead(): DbStore {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    const init: DbStore = { entries: [], nextId: 1 };
    fs.writeFileSync(DB_PATH, JSON.stringify(init, null, 2), "utf-8");
    return init;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as DbStore;
}

function fileWrite(store: DbStore): void {
  fs.writeFileSync(DB_PATH, JSON.stringify(store, null, 2), "utf-8");
}

// ─── Unified interface ─────────────────────────────────────────────────────────

async function read(): Promise<DbStore> {
  return USE_KV ? kvRead() : Promise.resolve(fileRead());
}

async function write(store: DbStore): Promise<void> {
  if (USE_KV) {
    await kvWrite(store);
  } else {
    fileWrite(store);
  }
}

export async function getEntriesByDate(date: string): Promise<FoodEntry[]> {
  const store = await read();
  return store.entries.filter((e) => e.date === date);
}

export async function addEntry(
  data: Omit<FoodEntry, "id" | "created_at">
): Promise<FoodEntry> {
  const store = await read();
  const entry: FoodEntry = {
    ...data,
    id: store.nextId++,
    created_at: new Date().toISOString(),
  };
  store.entries.push(entry);
  await write(store);
  return entry;
}

export async function deleteEntry(id: number): Promise<boolean> {
  const store = await read();
  const before = store.entries.length;
  store.entries = store.entries.filter((e) => e.id !== id);
  if (store.entries.length < before) {
    await write(store);
    return true;
  }
  return false;
}

import { NextRequest, NextResponse } from "next/server";
import { getEntriesByDate, addEntry } from "@/lib/db";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  if (!date) {
    return NextResponse.json({ error: "date query param required" }, { status: 400 });
  }
  const entries = await getEntriesByDate(date);
  return NextResponse.json(entries);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { food_name, calories, protein, carbs, fat, serving_size, quantity, date, meal_category } = body;
  if (!food_name || !date) {
    return NextResponse.json({ error: "food_name and date are required" }, { status: 400 });
  }
  const entry = await addEntry({
    food_name,
    calories: Number(calories),
    protein:  Number(protein),
    carbs:    Number(carbs),
    fat:      Number(fat),
    serving_size,
    quantity:  Number(quantity),
    date,
    meal_category,
  });
  return NextResponse.json(entry, { status: 201 });
}

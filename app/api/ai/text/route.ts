import { NextRequest, NextResponse } from "next/server";
import {
  getGeminiClient,
  MODEL_ID,
  nutritionSchema,
  NUTRITION_SYSTEM_PROMPT,
  NutritionResult,
} from "@/lib/gemini";

export async function POST(request: NextRequest) {
  let query: string;
  try {
    const body = await request.json();
    query = body?.query?.trim();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!query) {
    return NextResponse.json({ error: "'query' field is required" }, { status: 400 });
  }

  try {
    const model = getGeminiClient().getGenerativeModel({
      model: MODEL_ID,
      systemInstruction: NUTRITION_SYSTEM_PROMPT,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: nutritionSchema,
      },
    });

    const result = await model.generateContent(
      `Analyze the nutritional content of: "${query}"`
    );

    const data = JSON.parse(result.response.text()) as NutritionResult;
    return NextResponse.json(data);
  } catch (err) {
    console.error("[ai/text] Gemini error:", err);
    return NextResponse.json(
      { error: "Failed to analyze food description" },
      { status: 502 }
    );
  }
}

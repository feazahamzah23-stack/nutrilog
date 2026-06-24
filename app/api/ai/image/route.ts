import { NextRequest, NextResponse } from "next/server";
import {
  getGeminiClient,
  MODEL_ID,
  nutritionSchema,
  NUTRITION_SYSTEM_PROMPT,
  NutritionResult,
} from "@/lib/gemini";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/heic"];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 });
  }

  const file = formData.get("image") as File | null;
  if (!file) {
    return NextResponse.json({ error: "'image' field is required" }, { status: 400 });
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: `Unsupported image type '${file.type}'. Allowed: ${ALLOWED_MIME_TYPES.join(", ")}` },
      { status: 415 }
    );
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Image too large. Maximum size is 10 MB." },
      { status: 413 }
    );
  }

  try {
    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");

    const model = getGeminiClient().getGenerativeModel({
      model: MODEL_ID,
      systemInstruction: NUTRITION_SYSTEM_PROMPT,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: nutritionSchema,
      },
    });

    const result = await model.generateContent([
      "Identify every food item visible in this meal photo and estimate the nutritional content.",
      {
        inlineData: {
          data: base64,
          mimeType: file.type,
        },
      },
    ]);

    const data = JSON.parse(result.response.text()) as NutritionResult;
    return NextResponse.json(data);
  } catch (err) {
    console.error("[ai/image] Gemini error:", err);
    return NextResponse.json(
      { error: "Failed to analyze image" },
      { status: 502 }
    );
  }
}

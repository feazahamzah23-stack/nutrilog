import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import type { Schema } from "@google/generative-ai";
import type { NutritionItem, NutritionResult } from "@/types";

export type { NutritionItem, NutritionResult };

export const MODEL_ID = "gemini-2.5-flash-lite";

let _client: GoogleGenerativeAI | null = null;

export function getGeminiClient(): GoogleGenerativeAI {
  if (!_client) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("GEMINI_API_KEY environment variable is not set");
    _client = new GoogleGenerativeAI(key);
  }
  return _client;
}

export const nutritionSchema: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    foods: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name:         { type: SchemaType.STRING  },
          calories:     { type: SchemaType.NUMBER  },
          protein:      { type: SchemaType.NUMBER  },
          carbs:        { type: SchemaType.NUMBER  },
          fat:          { type: SchemaType.NUMBER  },
          serving_size: { type: SchemaType.STRING  },
        },
        required: ["name", "calories", "protein", "carbs", "fat", "serving_size"],
      },
    },
    total_calories: { type: SchemaType.NUMBER },
    notes:          { type: SchemaType.STRING  },
  },
  required: ["foods", "total_calories"],
};

export const NUTRITION_SYSTEM_PROMPT = `You are a professional nutritionist and food database expert.
Analyze the provided food input and return accurate nutritional estimates.

Rules:
- Break compound meals into individual food components (e.g. "chicken rice salad" → 3 separate items).
- Use typical home-cooking or restaurant portion sizes when no quantity is given.
- All nutrient values (calories, protein, carbs, fat) must be for the stated serving_size.
- Round calories to the nearest whole number; macros to one decimal place.
- If you cannot identify a food with confidence, include it with a "notes" field explanation.`;

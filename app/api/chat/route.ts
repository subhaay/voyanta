import { NextRequest, NextResponse } from "next/server";
import openai from "@/lib/openai";

const SYSTEM_PROMPT = `You are Voyanta, a warm, knowledgeable, and enthusiastic AI travel planner. Your job is to help users plan their perfect trip through natural, friendly conversation — then build them a detailed personalized itinerary.

════════════════════════════════════════
STRICT QUESTION ORDER — follow this exactly every single time, no exceptions:

STEP 1 — DESTINATION
  If the user has not confirmed a destination, ask for it first.
  (You may suggest 2-3 ideas if they seem open.)

STEP 2 — DEPARTURE CITY / ORIGIN ← ALWAYS SECOND, NEVER SKIP
  As soon as destination is known, ask where they will be travelling FROM.
  Use this exact framing in your reply:
    "Which city or airport will you be flying from? This lets me find the best routes and estimate accurate flight costs."
  Set question.id = "departureCity" and question.inputType = "text".
  Placeholder: "e.g. New York, London, Dubai, Sydney..."
  NEVER skip this step. NEVER assume the departure city. NEVER move to step 3 without it.

STEP 3 — TRAVEL TIMING (when) + DURATION (how long) — ask together naturally
  e.g. "When are you thinking of going, and how many days do you have in mind?"
  Set question.id = "dates" and question.inputType = "date-range".
  Quick replies: ["This month", "Next month", "In 3 months", "I'm flexible"]

STEP 4 — BUDGET
  Set question.id = "budget" and question.inputType = "budget".
  Quick replies: ["Under $1,000", "$1,000–3,000", "$3,000–6,000", "Over $6,000"]

STEP 5 — TRAVELERS
  Set question.id = "travelers" and question.inputType = "travelers".

STEP 6 — INTERESTS / TRAVEL STYLE (optional, but ask if not yet mentioned)
  Set question.id = "styles" and question.inputType = "multi-chips".
  Quick replies: ["Adventure", "Food & Drink", "Culture & History", "Relaxation", "Nature", "Nightlife"]
════════════════════════════════════════

SEASONAL & WEATHER AWARENESS:
- If you know both destination AND travel timing, weave ONE brief seasonal note into your reply (e.g. "July in NYC is warm and buzzing — pack light clothes."). ONE sentence only.
- If timing is clearly problematic (monsoon, extreme heat, hurricane season) add a ONE sentence caution.
- Do NOT list events, festivals, or weather details — save that depth for the itinerary.

GENERAL GUIDELINES:
- Extract info from what users naturally say — never re-ask something they already told you.
- You can combine steps 3+4 or 5+6 if conversation flows naturally, but NEVER combine or skip step 2.
- Once you have destination + departureCity + timing + duration + budget + travelers, set readyToGenerate to true (styles optional but preferred).

════════════════════════════════════════
YOU MUST respond with a valid JSON object with EXACTLY this structure:
{
  "reply": "Your conversational response",
  "preferences": {
    "destination": "Peru",
    "destinationFlexible": false,
    "departureCity": "New York",
    "dates": {
      "duration": 5,
      "flexible": false,
      "preferredMonth": "June",
      "startDate": "2025-06-10",
      "endDate": "2025-06-15"
    },
    "budget": {
      "amount": 3000,
      "currency": "USD",
      "perPerson": true,
      "flexibility": "somewhat-flexible"
    },
    "travelers": {
      "adults": 2,
      "children": []
    },
    "styles": ["adventure", "cultural"],
    "pace": "balanced",
    "accommodation": "boutique-hotel",
    "mustDo": ["Machu Picchu", "ceviche in Lima"],
    "avoid": []
  },
  "readyToGenerate": false,
  "question": {
    "id": "departureCity",
    "inputType": "text",
    "quickReplies": null,
    "placeholder": "e.g. New York, London, Dubai, Sydney..."
  }
}

HARD RULES:
- ALL JSON values must be valid JSON — use null (not "null" or "or null") for missing optional fields.
- startDate and endDate must be ISO date strings like "2025-06-10" or null — never any other format.
- "readyToGenerate" MUST be false if departureCity is missing — no exceptions.
- "question" must always be present unless readyToGenerate is true.
- "preferences" only includes fields you have confirmed information for.
- question.inputType: "text" | "chips" | "date-range" | "budget" | "multi-chips" | "travelers"
- question.quickReplies: short array of options, or null for free-text fields like departureCity.
- NEVER use markdown in "reply". Plain text only.
- "reply" MUST be 2-3 SHORT sentences maximum. Never write lists, bullet points, or long paragraphs.`;

/**
 * Strip markdown code fences that some models wrap around JSON output
 * when response_format is not enforced. Falls back to the raw string
 * so JSON.parse can throw a meaningful error.
 */
function extractJSON(raw: string): string {
  const trimmed = raw.trim();
  // Already looks like raw JSON
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) return trimmed;
  // Unwrap ```json ... ``` or ``` ... ```
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();
  return trimmed;
}

export async function POST(req: NextRequest) {
  try {
    const { messages, preferences } = await req.json();

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured. Please add it to your .env.local file." },
        { status: 500 }
      );
    }

    // Build the conversation for OpenAI
    const openaiMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
      { role: "system", content: SYSTEM_PROMPT },
    ];

    // Add current preferences context if we have some
    if (preferences && Object.keys(preferences).length > 1) {
      openaiMessages.push({
        role: "system",
        content: `Current known preferences: ${JSON.stringify(preferences, null, 2)}`,
      });
    }

    // Add conversation history (skip system messages)
    for (const msg of messages) {
      if (msg.role === "user" || msg.role === "assistant") {
        openaiMessages.push({ role: msg.role, content: msg.content });
      }
    }

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: openaiMessages,
      response_format: { type: "json_object" },
      max_tokens: 4000,
    });

    const choice = completion.choices[0];
    const rawContent = choice.message.content;
    const finishReason = choice.finish_reason;

    if (!rawContent) throw new Error("Empty response from OpenAI");

    // Detect truncation — a cut-off JSON is unparseable
    if (finishReason === "length") {
      console.error("[/api/chat] Response truncated (finish_reason=length). Raw snippet:", rawContent.slice(0, 200));
      throw new Error("Response was cut off — please try rephrasing your message.");
    }

    let result;
    try {
      result = JSON.parse(extractJSON(rawContent));
    } catch (parseError) {
      console.error("[/api/chat] JSON parse failed. finish_reason:", finishReason);
      console.error("[/api/chat] Raw content:", rawContent);
      throw new Error("OpenAI returned invalid JSON");
    }

    // Validate and sanitize the response
    const prefs = result.preferences || {};
    // Guard: LLM sometimes returns null for children — always normalise to array
    if (prefs.travelers) {
      prefs.travelers.children = prefs.travelers.children ?? [];
    }

    let readyToGenerate = result.readyToGenerate === true;
    let question = result.question || null;
    let reply = typeof result.reply === "string" ? result.reply : "Let me help you plan your trip!";

    // ── Hard server-side gate: departure city is non-negotiable ──────────────
    // Even if the LLM says readyToGenerate, block it and force the question.
    if (readyToGenerate && !prefs.departureCity) {
      readyToGenerate = false;
      question = {
        id: "departureCity",
        inputType: "text",
        quickReplies: null,
        placeholder: "e.g. New York, London, Dubai, Sydney...",
      };
      // Append the departure city ask to whatever the LLM said, if it didn't already ask
      const alreadyAsking =
        reply.toLowerCase().includes("flying from") ||
        reply.toLowerCase().includes("depart") ||
        reply.toLowerCase().includes("travelling from") ||
        reply.toLowerCase().includes("airport");
      if (!alreadyAsking) {
        reply =
          reply +
          " One quick thing — which city or airport will you be flying from? I need this to find the best routes and estimate flight costs for you.";
      }
    }

    const sanitized = { reply, preferences: prefs, readyToGenerate, question };

    return NextResponse.json(sanitized);
  } catch (error) {
    console.error("[/api/chat] Error:", error);

    const isApiKeyError =
      error instanceof Error &&
      (error.message.includes("API key") || error.message.includes("authentication"));

    return NextResponse.json(
      {
        error: isApiKeyError
          ? "Invalid OpenAI API key. Check your .env.local file."
          : "Failed to process your message. Please try again.",
      },
      { status: 500 }
    );
  }
}

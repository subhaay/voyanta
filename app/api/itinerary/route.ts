import { NextRequest, NextResponse } from "next/server";
import openai from "@/lib/openai";
import type { TripPreferences, Itinerary } from "@/types";
import { generateId } from "@/lib/utils";

function buildItineraryPrompt(preferences: TripPreferences): string {
  const {
    destination,
    dates,
    budget,
    travelers,
    styles,
    pace,
    accommodation,
    departureCity,
    mustDo,
    avoid,
    specialRequirements,
  } = preferences;

  const duration = dates?.duration || 7;
  const paceLabel = pace || "balanced";
  const travelStyles = styles?.join(", ") || "sightseeing, food, culture";
  const adultsCount = travelers?.adults || 2;
  const childrenInfo =
    travelers?.children && travelers.children.length > 0
      ? ` and ${travelers.children.length} child(ren) aged ${travelers.children.map((c) => c.age).join(", ")}`
      : "";
  const budgetStr = budget
    ? `${budget.currency} ${budget.amount.toLocaleString()} ${budget.perPerson ? "per person" : "total"} (${budget.flexibility})`
    : "moderate budget";
  const accommodationPref = accommodation || "mid-range-hotel";
  const mustDoStr = mustDo && mustDo.length > 0 ? `Must include: ${mustDo.join("; ")}` : "";
  const avoidStr = avoid && avoid.length > 0 ? `Avoid: ${avoid.join("; ")}` : "";

  // Build travel timing string for seasonal context
  let travelTiming = "";
  if (dates?.startDate && dates?.endDate) {
    travelTiming = `${dates.startDate} to ${dates.endDate}`;
  } else if (dates?.startDate) {
    travelTiming = `starting ${dates.startDate}`;
  } else if (dates?.preferredMonth) {
    travelTiming = `in ${dates.preferredMonth}${dates.flexible ? " (flexible)" : ""}`;
  } else {
    travelTiming = "timing not specified — use typical/best season recommendations";
  }

  // Flight context from departure city
  const flightContext = departureCity
    ? `The traveler departs from ${departureCity}. Estimate realistic round-trip flight costs from ${departureCity} to ${destination} in the budget breakdown. Consider typical flight duration and any stopover routes.`
    : "No departure city specified — omit flights from budget or note they are excluded.";

  return `Create a detailed, personalized ${duration}-day travel itinerary for ${destination}.

TRIP DETAILS:
- Travelers: ${adultsCount} adult(s)${childrenInfo}
- Travel timing: ${travelTiming}
- Budget: ${budgetStr}
- Travel style: ${travelStyles}
- Pace: ${paceLabel}
- Accommodation preference: ${accommodationPref}
${departureCity ? `- Departure city: ${departureCity}` : ""}
${mustDoStr}
${avoidStr}
${specialRequirements ? `- Special requirements: ${specialRequirements.join("; ")}` : ""}

SEASONAL & WEATHER CONTEXT (travel timing: ${travelTiming}):
Use your knowledge of ${destination}'s weather patterns for this travel period:
- What is the typical weather like (temperature range, rain, humidity, sunshine)?
- Is this peak season, shoulder season, or off-peak? What does that mean for crowds and prices?
- Are there any local festivals, events, or cultural moments happening during this period?
- Are there any weather-related risks or considerations (monsoon, extreme heat, hurricane season, etc.)?
- Incorporate this seasonal context into:
  * Activity recommendations (outdoor vs indoor balance, time of day, what to avoid)
  * The daily schedule (e.g. avoid midday heat, best light for photography, rainy afternoon options)
  * Travel tips (weather-specific clothing, gear, health precautions)
  * Packing suggestions (season-appropriate clothing and gear)
  * The overview and tagline should reference the season naturally

FLIGHT & BUDGET NOTES:
${flightContext}
- If it is shoulder/off-peak season, note the savings in the budget or overview.
- Budget breakdown numbers should realistically reflect the travel period (peak = higher hotel rates, etc.)

Generate a COMPLETE, realistic, and specific itinerary. Include actual place names, authentic local restaurants, real neighborhoods, and practical weather-aware tips.

Return a valid JSON object with EXACTLY this structure (all fields required):

{
  "id": "itin-[random 8 chars]",
  "title": "Evocative trip title (e.g. 'Tokyo: Temples, Ramen & Neon Nights')",
  "tagline": "One compelling sentence about this trip",
  "destination": "${destination}",
  "duration": ${duration},
  "pace": "${paceLabel}",
  "preferences": ${JSON.stringify(preferences)},
  "overview": "2-3 sentence overview of the trip experience",
  "highlights": ["highlight 1", "highlight 2", "highlight 3", "highlight 4", "highlight 5"],
  "days": [
    {
      "day": 1,
      "date": null,
      "title": "Arrival & First Impressions",
      "theme": "Short theme phrase",
      "location": "Neighborhood/area of the day",
      "morning": [
        {
          "id": "act-d1-m1",
          "name": "Specific Activity Name",
          "description": "2-3 sentence description with specific details",
          "duration": "2 hours",
          "type": "sightseeing",
          "cost": "$15 entry",
          "tip": "Practical insider tip",
          "familyFriendly": true
        }
      ],
      "afternoon": [...activities...],
      "evening": [...activities...],
      "overnightStay": "Hotel/area name",
      "localTip": "One useful local tip for this day",
      "mealHighlight": "Recommended restaurant or dish"
    }
    ... (one entry per day, total of ${duration} days)
  ],
  "accommodation": [
    {
      "id": "acc-1",
      "name": "Specific Hotel/Property Name",
      "area": "Neighborhood",
      "type": "${accommodationPref}",
      "priceRange": "$150-200/night",
      "rating": 4.5,
      "highlights": ["highlight 1", "highlight 2", "highlight 3"],
      "bookingNote": "Book 2-3 months in advance"
    },
    ... (2-3 options total)
  ],
  "foodHighlights": [
    {
      "id": "food-1",
      "name": "Specific Restaurant or Dish",
      "type": "restaurant",
      "description": "What makes it special",
      "priceRange": "$$",
      "area": "Neighborhood",
      "mustTry": true
    }
    ... (5-8 food highlights)
  ],
  "budgetBreakdown": {
    "total": ${budget?.amount || 3000},
    "currency": "${budget?.currency || "USD"}",
    "flights": { "estimated": 800, "note": "${departureCity ? `Round-trip economy from ${departureCity} — adjust for booking timing and season` : "Flights not included — no departure city provided"}" },
    "accommodation": { "estimated": 1200, "note": "Realistic estimate for ${accommodationPref}, ${duration - 1} nights (adjust for ${travelTiming} pricing)" },
    "food": { "estimated": 600, "note": "Mix of local restaurants and one special dinner" },
    "activities": { "estimated": 300, "note": "Entry fees, guided tours, and experiences" },
    "transport": { "estimated": 150, "note": "Local transit, taxis, and inter-city travel" },
    "misc": { "estimated": 200, "note": "Shopping, tips, travel insurance, emergencies" }
  },
  "travelTips": [
    {
      "id": "tip-1",
      "category": "transport",
      "tip": "Specific, actionable tip"
    }
    ... (6-10 tips covering transport, culture, money, safety, language, general)
  ],
  "packingSuggestions": [
    {
      "category": "Clothing",
      "items": ["item 1", "item 2", "item 3", "item 4"]
    },
    {
      "category": "Documents",
      "items": ["Passport", "Travel insurance", "Hotel confirmations"]
    },
    {
      "category": "Electronics",
      "items": ["Universal adapter", "Power bank", "Camera"]
    },
    {
      "category": "Health & Wellness",
      "items": ["Sunscreen", "Comfortable walking shoes", "First-aid kit"]
    }
  ],
  "alternativeOptions": [
    {
      "id": "alt-1",
      "title": "Alternative or extension idea",
      "description": "Brief description",
      "type": "activity"
    }
    ... (2-4 alternatives)
  ],
  "familyNotes": ${travelers?.children && travelers.children.length > 0 ? '["family-specific note 1", "family-specific note 2"]' : "null"},
  "createdAt": "${new Date().toISOString()}",
  "bookingStatus": "not-started",
  "bookingAgentReady": false
}

IMPORTANT RULES:
- Use REAL, SPECIFIC place names — not generic placeholders
- Each day should have 1-3 activities per time slot (morning/afternoon/evening)
- Activity "type" must be one of: relaxing, adventure, food, sightseeing, luxury, nature, nightlife, family, romance, cultural
- Food highlight "type" must be one of: restaurant, dish, market, experience
- PriceRange for food must be: "$", "$$", "$$$", or "$$$$"
- Budget breakdown numbers should roughly add up to the total budget
- Travel tips "category" must be: transport, culture, safety, money, language, or general
- Alternative "type" must be: destination, activity, accommodation, or routing
- Make the itinerary feel genuinely personalized to the user's stated preferences
- For family trips with children, ensure activities are age-appropriate and note family-friendly options`;
}

/**
 * Strip markdown code fences that some models wrap around JSON output
 * when response_format is not enforced. Falls back to the raw string
 * so JSON.parse can throw a meaningful error.
 */
function extractJSON(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) return trimmed;
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();
  return trimmed;
}

export async function POST(req: NextRequest) {
  try {
    const { preferences, messages } = (await req.json()) as {
      preferences: TripPreferences;
      messages?: Array<{ role: string; content: string }>;
    };

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured. Please add it to your .env.local file." },
        { status: 500 }
      );
    }

    if (!preferences.destination) {
      return NextResponse.json({ error: "Destination is required" }, { status: 400 });
    }

    const itineraryPrompt = buildItineraryPrompt(preferences);

    // Include conversation summary for context
    const conversationContext =
      messages && messages.length > 0
        ? `\n\nConversation context (for personalization):\n${messages
            .filter((m) => m.role !== "system")
            .slice(-8) // Last 8 messages for context
            .map((m) => `${m.role}: ${m.content}`)
            .join("\n")}`
        : "";

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are an expert travel planner. Generate detailed, realistic, and personalized travel itineraries. Always respond with valid JSON only — no markdown, no code blocks, just the raw JSON object.",
        },
        {
          role: "user",
          content: itineraryPrompt + conversationContext,
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 6000,
    });

    const rawContent = completion.choices[0].message.content;
    if (!rawContent) throw new Error("Empty response from OpenAI");

    let itinerary: Itinerary;
    try {
      itinerary = JSON.parse(extractJSON(rawContent));
    } catch {
      throw new Error("OpenAI returned invalid JSON for itinerary");
    }

    // Normalise required fields and guard against null values from LLM
    if (!itinerary.id) itinerary.id = generateId();
    if (!itinerary.createdAt) itinerary.createdAt = new Date();
    else itinerary.createdAt = new Date(itinerary.createdAt);

    // Ensure travelers.children is always an array (LLM sometimes returns null)
    if (itinerary.preferences?.travelers) {
      itinerary.preferences.travelers.children =
        itinerary.preferences.travelers.children ?? [];
    }

    // Ensure days have proper array structure
    if (itinerary.days) {
      itinerary.days = itinerary.days.map((day) => ({
        ...day,
        morning: Array.isArray(day.morning) ? day.morning : [],
        afternoon: Array.isArray(day.afternoon) ? day.afternoon : [],
        evening: Array.isArray(day.evening) ? day.evening : [],
      }));
    }

    return NextResponse.json({ itinerary });
  } catch (error) {
    console.error("[/api/itinerary] Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to generate itinerary. Please try again.",
      },
      { status: 500 }
    );
  }
}

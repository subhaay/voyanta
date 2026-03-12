// =============================================================================
// VOYANTA — Question Flow Engine
// =============================================================================
// This module determines which follow-up questions to ask and in what order.
// Future: Replace with an LLM-powered question generator that dynamically
// determines the next best question based on context.
// =============================================================================

import type { FollowUpQuestion, TripPreferences } from "@/types";
import { generateId } from "@/lib/utils";

// ─── All possible questions ────────────────────────────────────────────────

const QUESTIONS: Record<string, FollowUpQuestion> = {
  destination: {
    id: "destination",
    field: "destination",
    message: "Where in the world are you dreaming of going? Feel free to name a country, city, or region — or tell me you're open to suggestions.",
    subtext: "Be as specific or as vague as you'd like.",
    inputType: "text",
    quickReplies: ["Japan", "Italy", "Bali", "France", "Thailand", "Greece", "Surprise me"],
    placeholder: "Tokyo, Japan or Southeast Asia...",
    required: true,
    skippable: false,
  },
  dates: {
    id: "dates",
    field: "dates",
    message: "When are you looking to travel, and how long would you like the trip to be?",
    subtext: "Flexible on dates? Just let me know your ideal month or duration.",
    inputType: "text",
    quickReplies: ["7 days in June", "10 days, flexible", "2 weeks in September", "5 days next month"],
    placeholder: "e.g. 7 days in June, flexible on exact dates",
    required: true,
    skippable: false,
  },
  budget: {
    id: "budget",
    field: "budget",
    message: "What's your approximate total budget for this trip?",
    subtext: "This helps me tailor accommodations, dining, and activities to your comfort zone.",
    inputType: "chips",
    quickReplies: ["Under $2,000", "$2,000–$4,000", "$4,000–$8,000", "$8,000–$15,000", "$15,000+", "Flexible"],
    placeholder: "e.g. $5,000 total",
    required: true,
    skippable: false,
  },
  departureCity: {
    id: "departureCity",
    field: "departureCity",
    message: "What city will you be departing from?",
    subtext: "This helps estimate flights and travel time.",
    inputType: "text",
    quickReplies: ["New York", "Los Angeles", "London", "Chicago", "San Francisco", "Toronto"],
    placeholder: "e.g. New York, JFK",
    required: false,
    skippable: true,
  },
  travelers: {
    id: "travelers",
    field: "travelers",
    message: "How many people are traveling? Any children joining?",
    subtext: "I'll factor in family-friendly options if kids are along.",
    inputType: "travelers",
    quickReplies: ["Just me", "2 adults", "2 adults, 1 kid", "2 adults, 2 kids", "Group of friends"],
    required: true,
    skippable: false,
  },
  styles: {
    id: "styles",
    field: "styles",
    message: "What kind of traveler are you? Pick everything that resonates.",
    subtext: "Choose as many as you like — I'll find the right balance.",
    inputType: "multi-chips",
    quickReplies: [
      "Culture & History",
      "Food & Dining",
      "Adventure & Outdoors",
      "Relaxation",
      "Luxury",
      "Nightlife",
      "Nature & Wildlife",
      "Romance",
      "Family Fun",
      "Shopping",
    ],
    required: false,
    skippable: true,
  },
  pace: {
    id: "pace",
    field: "pace",
    message: "How would you like to pace the trip?",
    subtext: "This shapes how many places and activities we include each day.",
    inputType: "chips",
    quickReplies: [
      "Relaxed — slow down and soak it in",
      "Balanced — a mix of exploring and downtime",
      "Packed — see as much as possible",
    ],
    required: false,
    skippable: true,
  },
  accommodation: {
    id: "accommodation",
    field: "accommodation",
    message: "Any preference on where you'd like to stay?",
    subtext: "I'll find options that match your style and budget.",
    inputType: "chips",
    quickReplies: [
      "Luxury hotels",
      "Boutique hotels",
      "Mid-range hotels",
      "Airbnb / vacation rentals",
      "Resorts",
      "No preference",
    ],
    required: false,
    skippable: true,
  },
  mustDo: {
    id: "mustDo",
    field: "mustDo",
    message: "Is there anything you absolutely must do or see on this trip?",
    subtext: "A specific landmark, cuisine, activity — anything that would make this trip unforgettable.",
    inputType: "text",
    quickReplies: [
      "Cherry blossoms",
      "Local street food",
      "Ancient ruins",
      "Scenic hiking",
      "Cooking class",
      "Skip for now",
    ],
    placeholder: "e.g. See Mount Fuji, eat authentic ramen...",
    required: false,
    skippable: true,
  },
  avoid: {
    id: "avoid",
    field: "avoid",
    message: "Anything you'd like to avoid?",
    subtext: "Helps me steer clear of what doesn't suit you.",
    inputType: "text",
    quickReplies: [
      "Large tourist crowds",
      "Long bus rides",
      "Spicy food",
      "Very early mornings",
      "Beach / water",
      "Nothing particular",
    ],
    placeholder: "e.g. crowded tourist spots, long transit...",
    required: false,
    skippable: true,
  },
};

// ─── Priority order of questions ──────────────────────────────────────────

const QUESTION_PRIORITY: (keyof typeof QUESTIONS)[] = [
  "destination",
  "dates",
  "budget",
  "travelers",
  "departureCity",
  "styles",
  "pace",
  "accommodation",
  "mustDo",
  "avoid",
];

// Minimum questions before generating itinerary
const MIN_REQUIRED_ANSWERED = 4;

// ─── Helpers ──────────────────────────────────────────────────────────────

function isFieldFilled(field: string, prefs: TripPreferences): boolean {
  switch (field) {
    case "destination": return !!prefs.destination;
    case "dates": return !!(prefs.dates?.duration || prefs.dates?.startDate);
    case "budget": return !!prefs.budget?.amount;
    case "departureCity": return !!prefs.departureCity;
    case "travelers": return !!(prefs.travelers?.adults);
    case "styles": return !!(prefs.styles && prefs.styles.length > 0);
    case "pace": return !!prefs.pace;
    case "accommodation": return !!prefs.accommodation;
    case "mustDo": return !!(prefs.mustDo && prefs.mustDo.length > 0);
    case "avoid": return !!(prefs.avoid && prefs.avoid.length > 0);
    default: return false;
  }
}

/**
 * Parses the initial free-text request and extracts any preferences already mentioned.
 * Future: Replace with LLM intent extraction.
 */
export function parseInitialRequest(text: string): Partial<TripPreferences> {
  const lower = text.toLowerCase();
  const prefs: Partial<TripPreferences> = {};

  // Extract destination hints
  const destinations = [
    "japan", "italy", "paris", "bali", "greece", "thailand",
    "france", "spain", "london", "tokyo", "rome", "barcelona",
    "new york", "hawaii", "maldives", "iceland", "switzerland",
    "morocco", "peru", "costa rica", "mexico", "vietnam", "india",
  ];
  for (const dest of destinations) {
    if (lower.includes(dest)) {
      prefs.destination = dest.charAt(0).toUpperCase() + dest.slice(1);
      prefs.destinationFlexible = false;
      break;
    }
  }

  // Extract duration
  const durationMatch = lower.match(/(\d+)[- ]day/);
  if (durationMatch) {
    prefs.dates = { duration: parseInt(durationMatch[1]), flexible: false };
  }

  // Extract week mentions
  const weekMatch = lower.match(/(\d+)[- ]week/);
  if (weekMatch) {
    prefs.dates = { duration: parseInt(weekMatch[1]) * 7, flexible: false };
  }

  // Extract budget
  const budgetMatch = lower.match(/\$\s?(\d[\d,]*)/);
  if (budgetMatch) {
    prefs.budget = {
      amount: parseInt(budgetMatch[1].replace(/,/g, "")),
      currency: "USD",
      perPerson: lower.includes("per person") || lower.includes("each"),
      flexibility: "somewhat-flexible",
    };
  }

  // Detect "budget" keyword
  if (lower.includes("budget") && !prefs.budget) {
    prefs.budget = { amount: 3000, currency: "USD", perPerson: false, flexibility: "strict" };
  }
  if (lower.includes("luxury") || lower.includes("luxurious")) {
    prefs.styles = [...(prefs.styles || []), "luxury"];
    prefs.accommodation = "luxury-hotel";
  }

  // Detect kids / family
  if (lower.includes("kid") || lower.includes("child") || lower.includes("family")) {
    prefs.travelers = { adults: 2, children: [{ age: 8 }] };
    prefs.styles = [...(prefs.styles || []), "family"];
  }

  // Detect solo
  if (lower.includes("solo") || lower.includes("just me") || lower.includes("myself")) {
    prefs.travelers = { adults: 1, children: [] };
  }

  // Detect couple / romantic
  if (lower.includes("romantic") || lower.includes("honeymoon") || lower.includes("couple")) {
    prefs.travelers = { adults: 2, children: [] };
    prefs.styles = [...(prefs.styles || []), "romance"];
  }

  // Detect travel styles
  const styleMap: Record<string, TripPreferences["styles"]> = {
    food: ["food"],
    hiking: ["adventure", "nature"],
    museum: ["cultural", "sightseeing"],
    beach: ["relaxing"],
    adventure: ["adventure"],
    nightlife: ["nightlife"],
    nature: ["nature"],
    sightseeing: ["sightseeing"],
    relax: ["relaxing"],
  };
  for (const [keyword, styles] of Object.entries(styleMap)) {
    if (lower.includes(keyword) && styles) {
      prefs.styles = [...new Set([...(prefs.styles || []), ...styles])];
    }
  }

  prefs.destinationFlexible = !prefs.destination;

  return prefs;
}

/**
 * Returns the next question to ask based on what's missing.
 * Future: Replace with LLM that picks the most contextually relevant next question.
 */
export function getNextQuestion(
  preferences: TripPreferences,
  answeredIds: string[],
  totalAnswered: number
): FollowUpQuestion | null {
  // Check if we have enough to generate — at least MIN_REQUIRED_ANSWERED answered
  if (totalAnswered >= MIN_REQUIRED_ANSWERED && preferences.destination && preferences.dates) {
    // Check if required fields are filled
    const requiredFilled = QUESTION_PRIORITY
      .filter((q) => QUESTIONS[q].required)
      .every((q) => isFieldFilled(q, preferences) || answeredIds.includes(q));
    if (requiredFilled) return null; // Signal: ready to generate
  }

  // Find next unanswered question
  for (const qId of QUESTION_PRIORITY) {
    if (answeredIds.includes(qId)) continue;
    if (isFieldFilled(qId, preferences)) {
      // Mark as answered if already known from initial request
      continue;
    }
    return { ...QUESTIONS[qId], id: qId };
  }

  return null; // All questions answered
}

/**
 * Returns how many required questions remain unanswered.
 */
export function getProgressPercent(preferences: TripPreferences, answeredIds: string[]): number {
  const total = QUESTION_PRIORITY.length;
  const answered = QUESTION_PRIORITY.filter(
    (qId) => answeredIds.includes(qId) || isFieldFilled(qId, preferences)
  ).length;
  return Math.min(Math.round((answered / total) * 100), 95);
}

/**
 * Applies a user's text answer to the preferences object.
 * Future: Replace with LLM-powered entity extraction.
 */
export function applyAnswer(
  questionId: string,
  answer: string,
  preferences: TripPreferences
): Partial<TripPreferences> {
  const lower = answer.toLowerCase();
  const update: Partial<TripPreferences> = {};

  switch (questionId) {
    case "destination":
      if (lower.includes("surprise") || lower.includes("flexible") || lower.includes("open")) {
        update.destination = undefined;
        update.destinationFlexible = true;
      } else {
        update.destination = answer.trim();
        update.destinationFlexible = false;
      }
      break;

    case "dates": {
      const durMatch = lower.match(/(\d+)[- ]day/);
      const weekMatch = lower.match(/(\d+)[- ]week/);
      const duration = durMatch
        ? parseInt(durMatch[1])
        : weekMatch
        ? parseInt(weekMatch[1]) * 7
        : undefined;

      const flexible =
        lower.includes("flexible") ||
        lower.includes("open") ||
        lower.includes("any");

      // Month extraction
      const months = [
        "january","february","march","april","may","june",
        "july","august","september","october","november","december",
      ];
      const preferredMonth = months.find((m) => lower.includes(m));

      update.dates = {
        duration: duration ?? preferences.dates?.duration ?? 7,
        flexible,
        preferredMonth,
      };
      break;
    }

    case "budget": {
      const amountMatch = lower.replace(/,/g, "").match(/\$?\s?(\d+[k]?)/);
      let amount = 0;
      if (amountMatch) {
        const raw = amountMatch[1];
        amount = raw.endsWith("k") ? parseInt(raw) * 1000 : parseInt(raw);
      } else if (lower.includes("under 2") || lower.includes("$2,000")) {
        amount = 2000;
      } else if (lower.includes("2,000") || lower.includes("4,000") || lower.includes("2k") || lower.includes("4k")) {
        amount = 3000;
      } else if (lower.includes("4,000") || lower.includes("8,000") || lower.includes("8k")) {
        amount = 6000;
      } else if (lower.includes("8,000") || lower.includes("15,000") || lower.includes("15k")) {
        amount = 10000;
      } else if (lower.includes("15,000") || lower.includes("15k") || lower.includes("+")) {
        amount = 20000;
      } else if (lower.includes("flexible") || lower.includes("no limit")) {
        amount = 50000;
      }
      const perPerson = lower.includes("per person") || lower.includes("each");
      const flexibility = lower.includes("strict") ? "strict" : lower.includes("flexible") ? "flexible" : "somewhat-flexible";
      update.budget = { amount: amount || 5000, currency: "USD", perPerson, flexibility };
      break;
    }

    case "departureCity":
      update.departureCity = answer.trim();
      break;

    case "travelers": {
      const adultMatch = lower.match(/(\d+)\s*adult/);
      const kidsMatch = lower.match(/(\d+)\s*(kid|child|children)/);
      const adults = adultMatch ? parseInt(adultMatch[1]) : lower.includes("just me") || lower.includes("solo") ? 1 : 2;
      const kidsCount = kidsMatch ? parseInt(kidsMatch[1]) : 0;
      const children = Array.from({ length: kidsCount }, (_, i) => ({ age: 8 + i }));
      update.travelers = { adults, children };
      break;
    }

    case "styles": {
      const styleMap: Record<string, TripPreferences["styles"]> = {
        culture: ["cultural"],
        history: ["cultural", "sightseeing"],
        food: ["food"],
        dining: ["food"],
        adventure: ["adventure"],
        outdoor: ["adventure", "nature"],
        relax: ["relaxing"],
        luxury: ["luxury"],
        night: ["nightlife"],
        nature: ["nature"],
        wild: ["nature"],
        romance: ["romance"],
        family: ["family"],
        shopping: ["sightseeing"],
        sightseeing: ["sightseeing"],
      };
      const styles: TripPreferences["styles"] = [];
      for (const [keyword, s] of Object.entries(styleMap)) {
        if (lower.includes(keyword) && s) {
          styles.push(...s);
        }
      }
      update.styles = styles.length > 0 ? [...new Set(styles)] : ["sightseeing"];
      break;
    }

    case "pace":
      if (lower.includes("relax") || lower.includes("slow")) {
        update.pace = "relaxed";
      } else if (lower.includes("pack") || lower.includes("fast") || lower.includes("much")) {
        update.pace = "packed";
      } else {
        update.pace = "balanced";
      }
      break;

    case "accommodation":
      if (lower.includes("luxury")) update.accommodation = "luxury-hotel";
      else if (lower.includes("boutique")) update.accommodation = "boutique-hotel";
      else if (lower.includes("mid")) update.accommodation = "mid-range-hotel";
      else if (lower.includes("airbnb") || lower.includes("rental")) update.accommodation = "airbnb";
      else if (lower.includes("resort")) update.accommodation = "resort";
      else update.accommodation = "any";
      break;

    case "mustDo":
      if (!lower.includes("skip") && !lower.includes("nothing")) {
        update.mustDo = answer.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
      }
      break;

    case "avoid":
      if (!lower.includes("nothing") && !lower.includes("skip") && !lower.includes("particular")) {
        update.avoid = answer.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
      }
      break;
  }

  return update;
}

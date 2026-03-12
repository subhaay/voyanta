// =============================================================================
// VOYANTA — Itinerary Generator
// =============================================================================
// Mock implementation that produces realistic itineraries from collected
// trip preferences.
//
// Future: Replace generateItinerary() with an LLM API call (e.g. Claude API)
// that takes TripPreferences and returns a structured Itinerary.
// The interface contract (input/output types) stays the same.
// =============================================================================

import type {
  Itinerary,
  TripPreferences,
  DayPlan,
  AccommodationOption,
  FoodHighlight,
  BudgetBreakdown,
  TravelTip,
  PackingSuggestion,
  AlternativeOption,
  Activity,
} from "@/types";
import { generateId } from "@/lib/utils";
import { sleep } from "@/lib/utils";

// ─── Destination Data Bank ────────────────────────────────────────────────

const DESTINATION_DATA: Record<string, DestinationData> = {
  japan: {
    title: "Japan",
    taglines: [
      "Ancient temples, neon lights, and the world's best ramen",
      "Where tradition meets tomorrow",
      "Cherry blossoms, Zen gardens, and culinary magic",
    ],
    overview:
      "Japan is a mesmerizing blend of ancient culture and cutting-edge modernity. From the serene bamboo groves of Kyoto to the electric energy of Tokyo's Shibuya crossing, every moment feels intentional and extraordinary. The food alone is worth the flight.",
    highlights: [
      "Ancient Shinto shrines and Buddhist temples",
      "World-renowned ramen, sushi, and izakaya culture",
      "Bullet train (Shinkansen) experiences",
      "Stunning natural scenery from Mt. Fuji to Hakone",
      "Unique capsule hotels and ryokan stays",
    ],
    areas: ["Tokyo", "Kyoto", "Osaka", "Hakone", "Nara", "Hiroshima"],
    accommodations: [
      {
        id: generateId(),
        name: "The Okura Tokyo",
        area: "Toranomon, Tokyo",
        type: "luxury-hotel",
        priceRange: "$400–$600/night",
        rating: 4.9,
        highlights: ["Iconic Japanese luxury", "Stunning city views", "Award-winning cuisine", "Walking distance to Ginza"],
        bookingNote: "Future: AI agent will handle booking with payment authorization",
      },
      {
        id: generateId(),
        name: "Kyoto Granbell Hotel",
        area: "Gion, Kyoto",
        type: "boutique-hotel",
        priceRange: "$180–$280/night",
        rating: 4.7,
        highlights: ["Steps from Gion geisha district", "Modern design meets tradition", "Rooftop bar with mountain views"],
        bookingNote: "Future: AI agent will handle booking",
      },
      {
        id: generateId(),
        name: "Hoshinoya Kyoto",
        area: "Arashiyama, Kyoto",
        type: "resort",
        priceRange: "$500–$900/night",
        rating: 5.0,
        highlights: ["Only accessible by boat", "Luxury ryokan experience", "Organic kaiseki dining", "Private onsen"],
        bookingNote: "Future: AI agent will handle booking",
      },
    ],
    foodHighlights: [
      { id: generateId(), name: "Ichiran Ramen", type: "restaurant", description: "Solo dining booths for the ultimate ramen focus — rich tonkotsu broth, perfectly springy noodles", priceRange: "$", mustTry: true },
      { id: generateId(), name: "Tsukiji Outer Market", type: "market", description: "Fresh sushi and tamagoyaki from the world's most famous fish market neighborhood", priceRange: "$$", mustTry: true },
      { id: generateId(), name: "Kaiseki at Kikunoi", type: "restaurant", description: "Multi-course Japanese haute cuisine in a 100-year-old Kyoto restaurant", priceRange: "$$$$" },
      { id: generateId(), name: "Takoyaki in Dotonbori, Osaka", type: "experience", description: "Hot octopus balls from street stalls in Osaka's most vibrant food street", priceRange: "$", mustTry: true },
      { id: generateId(), name: "Matcha Everything", type: "experience", description: "Uji matcha soft-serve, matcha lattes, matcha KitKats — Kyoto's green obsession", priceRange: "$" },
    ],
    travelTips: [
      { id: generateId(), category: "transport", tip: "Get an IC card (Suica or Pasmo) at the airport — works on nearly all trains, buses, and even some convenience stores." },
      { id: generateId(), category: "culture", tip: "Bow when greeting and receiving items with both hands. Never stick chopsticks upright in rice — it's a funeral rite." },
      { id: generateId(), category: "money", tip: "Japan is still mostly cash-based. Carry yen at all times; 7-Eleven ATMs reliably accept international cards." },
      { id: generateId(), category: "transport", tip: "Book Shinkansen seats in advance, especially for the Nozomi (fastest) trains between Tokyo and Osaka/Kyoto." },
      { id: generateId(), category: "culture", tip: "Be quiet on public transportation — phone calls are considered rude on trains." },
      { id: generateId(), category: "general", tip: "Convenience stores (7-Eleven, FamilyMart, Lawson) serve genuinely great food. Don't snob them." },
    ],
    packing: [
      { category: "Clothing", items: ["Comfortable walking shoes (you'll walk 15k steps/day)", "Light layers for temples", "Socks without holes (many sites require shoe removal)", "Compact umbrella or rain jacket"] },
      { category: "Essentials", items: ["Universal power adapter", "Portable WiFi device or SIM card", "Cash in yen", "IC transport card"] },
      { category: "Health & Comfort", items: ["Blister plasters", "Hand sanitizer", "Any prescription meds (hard to find Western brands)", "Small day pack"] },
    ],
    alternatives: [
      { id: generateId(), title: "Extend to Hiroshima & Miyajima", description: "Add 2 days for one of Japan's most moving experiences — the Peace Memorial and the floating torii gate", type: "destination" },
      { id: generateId(), title: "Skip Tokyo, focus on Kyoto & Osaka", description: "A slower, more cultural journey through ancient Japan's former capitals", type: "routing" },
      { id: generateId(), title: "Add a ryokan night in Hakone", description: "Soak in an outdoor onsen with views of Mt. Fuji — the quintessential Japanese experience", type: "accommodation" },
    ],
    familyNotes: [
      "Universal Studios Japan in Osaka is a huge hit with kids — book tickets in advance.",
      "TeamLab digital art museums are incredible for children and adults alike.",
      "Japanese trains are extremely safe and kid-friendly; strollers are welcome.",
      "Convenience store food is mild and widely accepted by picky young eaters.",
      "Deer Park in Nara — kids can hand-feed over 1,000 free-roaming deer.",
    ],
  },

  italy: {
    title: "Italy",
    taglines: [
      "Art, pasta, and the sweetest dolce vita",
      "Every cobblestone has a story to tell",
      "La bella vita — beautiful life lived beautifully",
    ],
    overview:
      "Italy delivers an almost unfair density of beauty, history, and culinary genius. Every region feels like a different country — the fashion capital of Milan, the Renaissance soul of Florence, the ancient drama of Rome, and the romantic canal labyrinth of Venice.",
    highlights: [
      "The Colosseum, Vatican, and Roman Forum",
      "Michelangelo's David and the Uffizi Gallery",
      "Gondola rides and cicchetti bars in Venice",
      "Fresh-made pasta, truffles, and Barolo wine",
      "Amalfi Coast cliffside villages and turquoise water",
    ],
    areas: ["Rome", "Florence", "Venice", "Amalfi Coast", "Tuscany", "Milan"],
    accommodations: [
      {
        id: generateId(),
        name: "Hotel de Russie",
        area: "Via del Babuino, Rome",
        type: "luxury-hotel",
        priceRange: "$450–$700/night",
        rating: 4.9,
        highlights: ["Steps from the Spanish Steps", "Secret garden terrace", "Michelin-star dining"],
      },
      {
        id: generateId(),
        name: "Soprarno Suites",
        area: "Oltrarno, Florence",
        type: "boutique-hotel",
        priceRange: "$250–$400/night",
        rating: 4.8,
        highlights: ["Local neighborhood feel", "Handpicked antique furnishings", "Rooftop views of the Duomo"],
      },
      {
        id: generateId(),
        name: "Belmond Hotel Caruso",
        area: "Ravello, Amalfi Coast",
        type: "luxury-hotel",
        priceRange: "$700–$1,200/night",
        rating: 5.0,
        highlights: ["Infinity pool overlooking the sea", "Historic 11th-century palazzo", "Cooking classes with resident chef"],
      },
    ],
    foodHighlights: [
      { id: generateId(), name: "Supplì al Telefono", type: "dish", description: "Rome's crispy fried rice balls with molten mozzarella — the ultimate street snack near Campo de' Fiori", priceRange: "$", mustTry: true },
      { id: generateId(), name: "Trattoria Mario, Florence", type: "restaurant", description: "Cash-only, communal tables, legendary ribollita and bistecca — the soul of Florentine cooking", priceRange: "$$", mustTry: true },
      { id: generateId(), name: "Cicchetti Bar in Venice", type: "experience", description: "Stand-up wine bar snacks (like Venetian tapas) — the authentic Venetian way to eat and drink", priceRange: "$$" },
      { id: generateId(), name: "Gelato at Gelateria dei Neri", type: "restaurant", description: "Florence's finest artisanal gelato — try ricotta and fig or dark chocolate orange", priceRange: "$", mustTry: true },
    ],
    travelTips: [
      { id: generateId(), category: "culture", tip: "Dress modestly for churches — cover shoulders and knees. Many provide paper wraps at the door." },
      { id: generateId(), category: "money", tip: "Book Vatican and Uffizi tickets weeks in advance online to skip 2-hour lines." },
      { id: generateId(), category: "transport", tip: "Trenitalia and Italo high-speed trains connect major cities efficiently. Book in advance for best prices." },
      { id: generateId(), category: "general", tip: "Lunch is often better value — many restaurants offer a fixed 'menu del giorno' (meal of the day) for €12–18." },
      { id: generateId(), category: "culture", tip: "Avoid tourist-trap restaurants near major landmarks. Walk 5 minutes away for dramatically better food and prices." },
    ],
    packing: [
      { category: "Clothing", items: ["Comfortable walking shoes (cobblestones are relentless)", "Sundress or linen shirt for hot days", "Light cardigan or scarf for churches", "Smart-casual outfit for dinner"] },
      { category: "Essentials", items: ["Adapter (Italy uses Type L plugs)", "Small daypack", "Portable charger"] },
      { category: "Sun & Heat", items: ["Sunscreen SPF 50+", "Sunglasses", "Refillable water bottle (fountains everywhere)", "Small fan for summer"] },
    ],
    alternatives: [
      { id: generateId(), title: "Add Cinque Terre", description: "Five pastel fishing villages on dramatic cliffs — excellent for hiking between them on the Sentiero Azzurro trail", type: "destination" },
      { id: generateId(), title: "Tuscany Wine Country", description: "Rent a car and spend 2 days in Chianti visiting vineyards, hilltop towns, and truffle farms", type: "activity" },
      { id: generateId(), title: "Lake Como Day Trip", description: "From Milan, take a short train north for one of Europe's most beautiful lake landscapes", type: "destination" },
    ],
    familyNotes: [
      "Italians genuinely adore children — expect extra attention and warmth in restaurants.",
      "Rome's Borghese Gallery has a wonderful children's museum section.",
      "Pizza-making classes are a massive hit with kids of all ages.",
      "Water taxis and gondolas in Venice are exciting for young travelers.",
    ],
  },

  default: {
    title: "Your Dream Destination",
    taglines: ["An unforgettable journey awaits", "The adventure of a lifetime"],
    overview:
      "A carefully crafted journey designed around everything you told us — your pace, your style, your budget. Every day is thoughtfully balanced between discovery and genuine enjoyment.",
    highlights: [
      "Iconic landmarks and hidden local gems",
      "Authentic local cuisine experiences",
      "Comfortable accommodations suited to your style",
      "Flexible days built around your pace",
    ],
    areas: ["City Center", "Old Town", "Coastal Area", "Mountain Region"],
    accommodations: [
      {
        id: generateId(),
        name: "Grand Central Hotel",
        area: "City Center",
        type: "luxury-hotel",
        priceRange: "$250–$450/night",
        rating: 4.8,
        highlights: ["Central location", "Rooftop pool", "Award-winning restaurant"],
      },
      {
        id: generateId(),
        name: "The Boutique",
        area: "Historic Quarter",
        type: "boutique-hotel",
        priceRange: "$150–$250/night",
        rating: 4.7,
        highlights: ["Local neighborhood charm", "Individually designed rooms", "Excellent breakfast"],
      },
    ],
    foodHighlights: [
      { id: generateId(), name: "Local Market Morning", type: "market", description: "Explore the city's main produce market — sample local fruits, cheeses, and street snacks", priceRange: "$", mustTry: true },
      { id: generateId(), name: "Chef's Table Experience", type: "experience", description: "Multi-course tasting menu at the city's most celebrated restaurant", priceRange: "$$$$" },
      { id: generateId(), name: "Street Food Tour", type: "experience", description: "Guided evening walk through the city's best street food stalls", priceRange: "$$", mustTry: true },
    ],
    travelTips: [
      { id: generateId(), category: "general", tip: "Download offline maps before your trip — data can be unreliable in some areas." },
      { id: generateId(), category: "money", tip: "Always have local currency available — not everywhere accepts cards." },
      { id: generateId(), category: "transport", tip: "Get a local transit card on day one — it'll save you time and money on getting around." },
      { id: generateId(), category: "culture", tip: "Learn a few words in the local language — it goes a long way with locals." },
    ],
    packing: [
      { category: "Clothing", items: ["Comfortable walking shoes", "Layers for variable weather", "Light rain jacket", "Smart-casual outfit for evenings"] },
      { category: "Essentials", items: ["Universal adapter", "Portable charger", "Reusable water bottle", "Small daypack"] },
    ],
    alternatives: [
      { id: generateId(), title: "Extend Your Stay", description: "Add 2–3 extra days to explore at a slower pace and discover hidden neighborhoods", type: "routing" },
      { id: generateId(), title: "Day Trip Option", description: "A nearby town or countryside that pairs perfectly with your main destination", type: "destination" },
    ],
    familyNotes: [
      "Most major attractions offer family discounts — ask at the ticket window.",
      "Look for hotels with pools — a great base for mixing sightseeing with downtime.",
      "Plan at least one completely unscheduled afternoon for spontaneous family discoveries.",
    ],
  },
};

type DestinationData = {
  title: string;
  taglines: string[];
  overview: string;
  highlights: string[];
  areas: string[];
  accommodations: AccommodationOption[];
  foodHighlights: FoodHighlight[];
  travelTips: TravelTip[];
  packing: PackingSuggestion[];
  alternatives: AlternativeOption[];
  familyNotes: string[];
};

// ─── Day Generator ────────────────────────────────────────────────────────

function generateDays(
  destination: string,
  duration: number,
  preferences: TripPreferences,
  data: DestinationData
): DayPlan[] {
  const areas = data.areas;
  const isFamily = (preferences.travelers?.children?.length ?? 0) > 0;
  const isRomance = preferences.styles?.includes("romance");
  const isAdventure = preferences.styles?.includes("adventure");
  const pace = preferences.pace ?? "balanced";
  const dest = destination.toLowerCase();

  const activitiesPerTime = pace === "packed" ? 3 : pace === "relaxed" ? 1 : 2;

  const activityBanks = {
    japan: {
      morning: [
        { name: "Senso-ji Temple at Dawn", description: "Tokyo's oldest temple before the crowds arrive — incense drifting through the morning mist", duration: "2 hrs", type: "cultural" as const, tip: "Arrive before 7am for a serene experience" },
        { name: "Tsukiji Market Breakfast", description: "Fresh sushi and tamagoyaki at the world-famous outer market stalls", duration: "1.5 hrs", type: "food" as const },
        { name: "Fushimi Inari Trail", description: "Walk through thousands of vermilion torii gates up the sacred mountain — magnificent at sunrise", duration: "2–3 hrs", type: "adventure" as const, tip: "Wear comfortable shoes — it's a genuine hike" },
        { name: "Arashiyama Bamboo Grove", description: "Walk through Kyoto's iconic bamboo forest before tourist crowds arrive", duration: "1.5 hrs", type: "nature" as const },
        { name: "Nishiki Market", description: "Kyoto's narrow 400-year-old covered market — the city's kitchen. Sample pickles, mochi, and fresh tofu", duration: "1.5 hrs", type: "food" as const },
      ],
      afternoon: [
        { name: "teamLab Planets", description: "Immersive digital art museum — walk through water and mirrors in a mind-bending experience", duration: "2.5 hrs", type: "cultural" as const, familyFriendly: true },
        { name: "Shibuya Crossing & Sky Deck", description: "Experience the world's busiest pedestrian crossing, then head up for views from Shibuya Sky", duration: "2 hrs", type: "sightseeing" as const },
        { name: "Philosopher's Path, Kyoto", description: "A serene 2km canal-side walk connecting Nanzen-ji to Ginkaku-ji through local neighborhoods", duration: "2 hrs", type: "relaxing" as const },
        { name: "Dotonbori Osaka", description: "Osaka's neon-lit food and entertainment district — takoyaki, crab, and ramen in every direction", duration: "3 hrs", type: "food" as const, familyFriendly: true },
        { name: "Meiji Jingu Shrine & Harajuku", description: "Tokyo's most serene shrine, followed by the wildly fashionable streets of Harajuku", duration: "3 hrs", type: "cultural" as const },
      ],
      evening: [
        { name: "Izakaya Dinner in Shinjuku Golden Gai", description: "Tiny atmospheric bars in a labyrinth of alleys — each holding 6–8 people, each with a unique character", duration: "2–3 hrs", type: "food" as const, tip: "Look for places with English menus outside" },
        { name: "Sake Tasting Bar", description: "Curated flight of regional sakes with expert guidance in a converted warehouse bar", duration: "1.5 hrs", type: "food" as const },
        { name: "Pontocho Alley, Kyoto", description: "Dine in a lantern-lit narrow alley — arguably the most atmospheric dining street on earth", duration: "2.5 hrs", type: "food" as const },
        { name: "Onsen at Hakone", description: "Soak in a traditional outdoor hot spring with views of Mt. Fuji in the evening light", duration: "2 hrs", type: "relaxing" as const },
      ],
    },
    italy: {
      morning: [
        { name: "Vatican Museums & Sistine Chapel", description: "Arrive at opening to see Michelangelo's masterpiece ceiling before the crowds press in", duration: "3 hrs", type: "cultural" as const, tip: "Book online — skip lines entirely" },
        { name: "Uffizi Gallery, Florence", description: "Botticelli's Birth of Venus, Da Vinci, Caravaggio — Europe's greatest collection of Renaissance art", duration: "3 hrs", type: "cultural" as const },
        { name: "Colosseum & Roman Forum", description: "Stand inside the ancient amphitheater where gladiators fought, then walk through the Forum ruins", duration: "3 hrs", type: "sightseeing" as const, tip: "Audio guide is worth every euro" },
        { name: "Rialto Market, Venice", description: "Venice's main market spills with fresh lagoon fish, colorful produce, and morning espresso rituals", duration: "1.5 hrs", type: "food" as const },
        { name: "Boboli Gardens, Florence", description: "Wander the sculpted Renaissance gardens behind the Pitti Palace as the city wakes up below", duration: "2 hrs", type: "relaxing" as const },
      ],
      afternoon: [
        { name: "Piazza Navona & Trastevere", description: "Baroque fountains, street artists, and Rome's most charming medieval neighborhood for a slow afternoon wander", duration: "3 hrs", type: "sightseeing" as const },
        { name: "Chianti Classico Wine Tour", description: "Visit a family-run vineyard in the rolling Tuscan hills for wine, olive oil, and sunset views", duration: "4 hrs", type: "food" as const },
        { name: "Gondola Ride, Venice", description: "The ultimate Venetian classic — glide through narrow canals in a lacquered wooden boat", duration: "45 mins", type: "romance" as const },
        { name: "Accademia Gallery, Florence", description: "See Michelangelo's David in its full scale — breathtaking even after all the photographs you've seen", duration: "2 hrs", type: "cultural" as const },
        { name: "Positano by Boat", description: "Hire a small boat to explore the Amalfi Coast from the water — sea caves, hidden beaches, and dramatic cliffs", duration: "3 hrs", type: "adventure" as const },
      ],
      evening: [
        { name: "Aperitivo Hour in Milan Style", description: "Pre-dinner Aperol Spritz and cicchetti at a canal-side bar — the sacred Italian evening ritual", duration: "1.5 hrs", type: "food" as const },
        { name: "Trastevere Neighborhood Dinner", description: "Rome's most atmospheric dinner neighborhood — family restaurants packed with locals in cobblestone piazzas", duration: "2.5 hrs", type: "food" as const },
        { name: "Evening at the Trevi Fountain", description: "Toss a coin after the day-trippers leave — the fountain is lit beautifully and almost peaceful after 10pm", duration: "45 mins", type: "sightseeing" as const },
        { name: "Rooftop Dinner in Florence", description: "Watch the Duomo fade to gold at sunset over a glass of Brunello — the most beautiful evening in Italy", duration: "3 hrs", type: "romance" as const },
      ],
    },
    default: {
      morning: [
        { name: "Old Town Walking Tour", description: "Explore the historic city center with a local guide — architecture, history, and hidden courtyards", duration: "2.5 hrs", type: "cultural" as const },
        { name: "Local Market Visit", description: "The city's main morning market — local produce, spices, cheeses, and coffee rituals", duration: "1.5 hrs", type: "food" as const },
        { name: "Museum of History & Art", description: "The city's premier museum — artifacts and artworks spanning centuries of local culture", duration: "2 hrs", type: "cultural" as const },
      ],
      afternoon: [
        { name: "Landmark Tour", description: "The city's most iconic viewpoint — sweeping panoramas of the skyline, harbor, or mountains", duration: "2 hrs", type: "sightseeing" as const },
        { name: "Botanical Gardens", description: "A peaceful afternoon in one of the city's most beautiful green spaces", duration: "1.5 hrs", type: "relaxing" as const },
        { name: "Neighborhood Food Walk", description: "Guided exploration of a local neighborhood with tastings at family-owned spots", duration: "3 hrs", type: "food" as const },
      ],
      evening: [
        { name: "Sunset Viewpoint", description: "The best spot in the city to watch the sun go down — bring a drink", duration: "1 hr", type: "relaxing" as const },
        { name: "Local Restaurant Experience", description: "Dinner at a beloved neighborhood restaurant — no tourists, great food", duration: "2.5 hrs", type: "food" as const },
        { name: "Night Market / Evening Stroll", description: "The city comes alive after dark — local night market, street performers, evening culture", duration: "2 hrs", type: "sightseeing" as const },
      ],
    },
  };

  const bank = dest.includes("japan") || dest.includes("tokyo") || dest.includes("kyoto")
    ? activityBanks.japan
    : dest.includes("italy") || dest.includes("rome") || dest.includes("florence")
    ? activityBanks.italy
    : activityBanks.default;

  const days: DayPlan[] = [];

  for (let i = 1; i <= Math.min(duration, 10); i++) {
    const areaIdx = Math.floor(((i - 1) / duration) * areas.length);
    const area = areas[Math.min(areaIdx, areas.length - 1)];

    const morningActs = bank.morning.slice(
      (i - 1) % bank.morning.length,
      ((i - 1) % bank.morning.length) + activitiesPerTime
    );
    const afternoonActs = bank.afternoon.slice(
      (i - 1) % bank.afternoon.length,
      ((i - 1) % bank.afternoon.length) + activitiesPerTime
    );
    const eveningActs = bank.evening.slice(
      (i - 1) % bank.evening.length,
      ((i - 1) % bank.evening.length) + 1
    );

    const dayThemes = [
      "Arrival & First Impressions",
      "Icons & History",
      "Local Life & Markets",
      "Hidden Gems",
      "Day Trip Adventure",
      "Art & Culture Deep Dive",
      "Relaxation & Flavors",
      "Scenic Exploration",
      "Final Discoveries",
      "Farewell & Reflection",
    ];

    days.push({
      day: i,
      title: i === 1 ? `Day 1 — Arrival in ${area}` : i === duration ? `Day ${duration} — Farewell` : `Day ${i} — ${dayThemes[Math.min(i - 1, dayThemes.length - 1)]}`,
      theme: dayThemes[Math.min(i - 1, dayThemes.length - 1)],
      location: area,
      morning: morningActs.map((a, idx) => ({ ...a, id: `${i}-morning-${idx}` })) as Activity[],
      afternoon: afternoonActs.map((a, idx) => ({ ...a, id: `${i}-afternoon-${idx}` })) as Activity[],
      evening: eveningActs.map((a, idx) => ({ ...a, id: `${i}-evening-${idx}` })) as Activity[],
      overnightStay: data.accommodations[Math.min(areaIdx, data.accommodations.length - 1)]?.name,
      localTip: data.travelTips[i % data.travelTips.length]?.tip,
      mealHighlight: data.foodHighlights[i % data.foodHighlights.length]?.name,
    });
  }

  return days;
}

// ─── Budget Calculator ─────────────────────────────────────────────────────

function calculateBudget(prefs: TripPreferences, duration: number): BudgetBreakdown {
  const totalBudget = prefs.budget?.amount ?? 5000;
  const nights = duration - 1;
  const isLuxury = prefs.accommodation === "luxury-hotel" || prefs.styles?.includes("luxury");
  const isBudget = prefs.accommodation === "hostel";

  const flightEst = prefs.departureCity ? (isLuxury ? 1800 : 900) : 0;
  const hotelPerNight = isLuxury ? 380 : isBudget ? 60 : 180;
  const hotelEst = hotelPerNight * nights;
  const foodPerDay = isLuxury ? 120 : isBudget ? 40 : 80;
  const foodEst = foodPerDay * duration;
  const activitiesEst = isLuxury ? 800 : 400;
  const transportEst = 200;
  const miscEst = Math.round(totalBudget * 0.08);

  return {
    total: totalBudget,
    currency: prefs.budget?.currency ?? "USD",
    flights: flightEst > 0 ? { estimated: flightEst, note: "Economy class, round trip estimate" } : undefined,
    accommodation: { estimated: hotelEst, note: `${nights} nights at ~$${hotelPerNight}/night` },
    food: { estimated: foodEst, note: `~$${foodPerDay}/person/day including dining out` },
    activities: { estimated: activitiesEst, note: "Entry fees, tours, and experiences" },
    transport: { estimated: transportEst, note: "Local transit, taxis, and day trip transport" },
    misc: { estimated: miscEst, note: "Souvenirs, shopping, and unexpected delights" },
  };
}

// ─── Main Generator ────────────────────────────────────────────────────────

/**
 * Generates a complete itinerary from collected preferences.
 *
 * @future Replace this entire function body with:
 *   const response = await anthropic.messages.create({
 *     model: "claude-opus-4-6",
 *     system: ITINERARY_SYSTEM_PROMPT,
 *     messages: [{ role: "user", content: JSON.stringify(preferences) }]
 *   });
 *   return parseItineraryFromLLM(response);
 */
export async function generateItinerary(preferences: TripPreferences): Promise<Itinerary> {
  // Simulate AI thinking time
  await sleep(2500);

  const dest = (preferences.destination ?? "your destination").toLowerCase();
  const destKey = dest.includes("japan") || dest.includes("tokyo") || dest.includes("kyoto")
    ? "japan"
    : dest.includes("italy") || dest.includes("rome") || dest.includes("florence") || dest.includes("venice")
    ? "italy"
    : "default";

  const data = DESTINATION_DATA[destKey];
  const duration = preferences.dates?.duration ?? 7;
  const tagline = data.taglines[Math.floor(Math.random() * data.taglines.length)];
  const isFamily = (preferences.travelers?.children?.length ?? 0) > 0;

  const days = generateDays(dest, duration, preferences, data);
  const budgetBreakdown = calculateBudget(preferences, duration);

  // Filter accommodations by preference
  let accommodations = data.accommodations;
  if (preferences.accommodation && preferences.accommodation !== "any") {
    const filtered = accommodations.filter((a) => a.type === preferences.accommodation);
    if (filtered.length > 0) accommodations = filtered;
  }

  return {
    id: generateId(),
    title: `${duration}-Day ${data.title} ${preferences.styles?.includes("luxury") ? "Luxury " : ""}Journey`,
    tagline,
    destination: preferences.destination ?? data.title,
    duration,
    pace: preferences.pace ?? "balanced",
    preferences,
    overview: data.overview,
    highlights: data.highlights,
    days,
    accommodation: accommodations,
    foodHighlights: data.foodHighlights,
    budgetBreakdown,
    travelTips: data.travelTips,
    packingSuggestions: data.packing,
    alternativeOptions: data.alternatives,
    familyNotes: isFamily ? data.familyNotes : undefined,
    createdAt: new Date(),
    bookingStatus: "not-started",
    bookingAgentReady: false, // future: true when booking agent is implemented
  };
}

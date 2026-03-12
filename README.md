# Voyanta — AI Travel Planner

A production-ready MVP AI travel planner built with Next.js 15, TypeScript, Tailwind CSS, and Framer Motion. Users describe their dream trip in plain language; Voyanta asks smart follow-up questions and produces a polished, personalized day-by-day itinerary.

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pages

| Route | Description |
|---|---|
| `/` | Landing page — hero, features, sample prompts, pricing |
| `/plan` | Conversational planner experience |
| `/results` | Generated itinerary with days, budget, food, hotels |
| `/pricing` | Full pricing tiers with feature comparison |
| `/how-it-works` | Step-by-step explanation |
| `/about` | Mission and values |

## Tech Stack

- **Next.js 15** — App Router, TypeScript
- **Tailwind CSS** — Styling with custom sand/gold palette
- **Framer Motion** — Smooth, tasteful animations
- **React hooks** — Local state (no external state library)
- **Mock AI** — Deterministic planner flow (swap with LLM — see below)

## Project Structure

```
voyanta/
├── app/                      # Next.js App Router pages
├── components/
│   ├── landing/              # Landing page sections
│   ├── planner/              # Chat interface components
│   ├── results/              # Itinerary result components
│   ├── shared/               # Navbar, Footer
│   └── ui/                   # Primitive UI components
├── lib/
│   ├── utils.ts
│   └── planner/
│       ├── questionFlow.ts   # Q&A logic → replace with LLM
│       └── itineraryGenerator.ts  # Generator → replace with LLM
├── hooks/
│   └── usePlanner.ts         # Planner state machine
├── types/index.ts            # All TypeScript types
├── .env.example
└── README.md
```

## AI Integration

To connect a real LLM, replace the mock implementations:

**Question flow** (`lib/planner/questionFlow.ts` → `getNextQuestion()`):
```typescript
// Replace with LLM call to dynamically pick the most relevant next question
const response = await anthropic.messages.create({...})
```

**Itinerary generator** (`lib/planner/itineraryGenerator.ts` → `generateItinerary()`):
```typescript
// Replace with LLM call that returns a structured Itinerary
const response = await anthropic.messages.create({...})
return parseItineraryFromLLM(response)
```

The `Itinerary` and `TripPreferences` type contracts stay the same — only the implementation changes.

## Future Booking Agent

Integration points are clearly documented throughout the codebase:
- `BookingCTA` component — UI upsell placeholder
- `BookingAuthorization` type — payment authorization interface
- `FlightBookingRequest`, `HotelBookingRequest`, `ActivityBookingRequest` types
- `bookingStatus` field on `Itinerary`

See `.env.example` for required API keys.

## Deployment

```bash
# Vercel (recommended)
npx vercel

# Or standard build
npm run build && npm start
```

Set `NEXT_PUBLIC_APP_URL` in production environment variables.

## Customization

**App name:** Update `NEXT_PUBLIC_APP_NAME` in `.env.local` and `app/layout.tsx`

**Brand color:** Primary gold is `#bfa06e` — search and replace to rebrand

**New destinations:** Add to `DESTINATION_DATA` in `lib/planner/itineraryGenerator.ts`

**Pricing:** Edit tiers in `app/pricing/page.tsx`

---

Built with care for curious travelers everywhere.

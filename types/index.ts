// =============================================================================
// VOYANTA — Core Type Definitions
// =============================================================================
// Future AI booking agent will extend these types with booking-specific fields.

export type TravelStyle =
  | "relaxing"
  | "adventure"
  | "food"
  | "sightseeing"
  | "luxury"
  | "nature"
  | "nightlife"
  | "family"
  | "romance"
  | "cultural";

export type TripPace = "relaxed" | "balanced" | "packed";

export type AccommodationType =
  | "luxury-hotel"
  | "boutique-hotel"
  | "mid-range-hotel"
  | "airbnb"
  | "hostel"
  | "resort"
  | "any";

export type TransportStyle = "public" | "private-car" | "mixed" | "walking" | "rental-car";

export interface ChildInfo {
  age: number;
}

export interface TravelerInfo {
  adults: number;
  children: ChildInfo[];
}

export interface TripDates {
  startDate?: string;
  endDate?: string;
  duration?: number;
  flexible: boolean;
  preferredMonth?: string;
}

export interface BudgetInfo {
  amount: number;
  currency: string;
  perPerson: boolean;
  flexibility: "strict" | "somewhat-flexible" | "flexible";
}

export interface TripPreferences {
  destination?: string;
  destinationFlexible: boolean;
  alternativeDestinations?: string[];
  dates?: TripDates;
  budget?: BudgetInfo;
  departureCity?: string;
  travelers?: TravelerInfo;
  styles?: TravelStyle[];
  pace?: TripPace;
  accommodation?: AccommodationType;
  transportStyle?: TransportStyle;
  foodPreferences?: string[];
  activityLevel?: "low" | "moderate" | "high";
  mustDo?: string[];
  avoid?: string[];
  specialRequirements?: string[];
}

// =============================================================================
// CHAT / PLANNER FLOW
// =============================================================================

export type MessageRole = "assistant" | "user" | "system";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  questionId?: string;
  metadata?: Record<string, unknown>;
}

export type QuestionInputType =
  | "text"
  | "chips"
  | "date-range"
  | "number"
  | "budget"
  | "multi-chips"
  | "travelers";

export interface FollowUpQuestion {
  id: string;
  field: keyof TripPreferences | "initial";
  message: string;
  subtext?: string;
  inputType: QuestionInputType;
  quickReplies?: string[];
  placeholder?: string;
  required: boolean;
  skippable: boolean;
}

export type PlannerPhase =
  | "welcome"
  | "collecting"
  | "generating"
  | "complete";

export interface PlannerState {
  phase: PlannerPhase;
  messages: ChatMessage[];
  preferences: TripPreferences;
  currentQuestion: FollowUpQuestion | null;
  questionHistory: string[]; // array of question IDs answered
  rawInitialRequest: string;
  isTyping: boolean;
  itineraryId?: string;
}

// =============================================================================
// ITINERARY
// =============================================================================

export interface Activity {
  id: string;
  name: string;
  description: string;
  duration: string;
  type: TravelStyle;
  cost?: string;
  tip?: string;
  familyFriendly?: boolean;
}

export interface DayPlan {
  day: number;
  date?: string;
  title: string;
  theme: string;
  location: string;
  morning: Activity[];
  afternoon: Activity[];
  evening: Activity[];
  overnightStay?: string;
  localTip?: string;
  mealHighlight?: string;
}

export interface AccommodationOption {
  id: string;
  name: string;
  area: string;
  type: AccommodationType;
  priceRange: string;
  rating: number;
  highlights: string[];
  bookingNote?: string; // future: AI booking agent hook point
}

export interface FoodHighlight {
  id: string;
  name: string;
  type: "restaurant" | "dish" | "market" | "experience";
  description: string;
  priceRange: "$" | "$$" | "$$$" | "$$$$";
  area?: string;
  mustTry?: boolean;
}

export interface BudgetBreakdown {
  total: number;
  currency: string;
  flights?: { estimated: number; note: string };
  accommodation: { estimated: number; note: string };
  food: { estimated: number; note: string };
  activities: { estimated: number; note: string };
  transport: { estimated: number; note: string };
  misc: { estimated: number; note: string };
}

export interface AlternativeOption {
  id: string;
  title: string;
  description: string;
  type: "destination" | "activity" | "accommodation" | "routing";
}

export interface TravelTip {
  id: string;
  category: "transport" | "culture" | "safety" | "money" | "language" | "general";
  tip: string;
}

export interface PackingSuggestion {
  category: string;
  items: string[];
}

export interface Itinerary {
  id: string;
  title: string;
  tagline: string;
  destination: string;
  duration: number;
  pace: TripPace;
  preferences: TripPreferences;
  overview: string;
  highlights: string[];
  days: DayPlan[];
  accommodation: AccommodationOption[];
  foodHighlights: FoodHighlight[];
  budgetBreakdown: BudgetBreakdown;
  travelTips: TravelTip[];
  packingSuggestions: PackingSuggestion[];
  alternativeOptions: AlternativeOption[];
  familyNotes?: string[];
  createdAt: Date;
  // Future: booking agent integration points
  bookingStatus?: "not-started" | "in-progress" | "confirmed";
  bookingAgentReady?: boolean;
}

// =============================================================================
// PRICING
// =============================================================================

export interface PricingTier {
  id: "basic" | "mid" | "lux";
  name: string;
  tagline: string;
  price: number;
  billingPeriod: "month" | "year";
  features: string[];
  highlighted?: boolean;
  ctaLabel: string;
}

// =============================================================================
// FUTURE BOOKING AGENT INTERFACES
// (Placeholder types — not implemented in v1)
// These will be implemented when the AI booking agent is added.
// =============================================================================

/** @future AI booking agent — flights */
export interface FlightBookingRequest {
  itineraryId: string;
  departureCity: string;
  destination: string;
  dates: TripDates;
  travelers: TravelerInfo;
  cabinClass: "economy" | "business" | "first";
  paymentToken?: string; // future: secure payment token
}

/** @future AI booking agent — hotels */
export interface HotelBookingRequest {
  itineraryId: string;
  accommodationId: string;
  checkIn: string;
  checkOut: string;
  travelers: TravelerInfo;
  paymentToken?: string;
}

/** @future AI booking agent — activities */
export interface ActivityBookingRequest {
  itineraryId: string;
  activityId: string;
  date: string;
  travelers: TravelerInfo;
  paymentToken?: string;
}

/** @future Unified booking authorization */
export interface BookingAuthorization {
  userId: string;
  itineraryId: string;
  maxBudget: number;
  currency: string;
  authorizedAt: Date;
  expiresAt: Date;
  scope: ("flights" | "hotels" | "activities")[];
}

import { Check, X, Zap } from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const TIERS = [
  {
    id: "basic",
    name: "Basic",
    tagline: "For occasional travelers",
    price: 19.99,
    period: "month",
    description: "Everything you need to plan a great trip, up to 3 times per month.",
    color: "border-slate-200",
    headerBg: "bg-slate-50",
    features: [
      { label: "3 AI itineraries per month", included: true },
      { label: "Day-by-day trip planning", included: true },
      { label: "Budget breakdown", included: true },
      { label: "Accommodation suggestions", included: true },
      { label: "Food & dining highlights", included: true },
      { label: "Travel tips & packing list", included: true },
      { label: "PDF export", included: false },
      { label: "Multiple itinerary revisions", included: false },
      { label: "Multi-destination routing", included: false },
      { label: "Concierge-style planning", included: false },
      { label: "AI booking agent access", included: false },
    ],
    cta: "Get Started",
    ctaVariant: "outline" as const,
    highlighted: false,
  },
  {
    id: "explorer",
    name: "Explorer",
    tagline: "For frequent travelers",
    price: 29.99,
    period: "month",
    description: "Unlimited plans, deeper personalization, and full revision support.",
    color: "border-[#bfa06e]",
    headerBg: "bg-slate-900",
    features: [
      { label: "Unlimited AI itineraries", included: true },
      { label: "Day-by-day trip planning", included: true },
      { label: "Budget breakdown", included: true },
      { label: "Accommodation suggestions", included: true },
      { label: "Food & dining highlights", included: true },
      { label: "Travel tips & packing list", included: true },
      { label: "PDF export", included: true },
      { label: "Up to 5 itinerary revisions", included: true },
      { label: "Multi-destination routing", included: true },
      { label: "Concierge-style planning", included: false },
      { label: "AI booking agent access", included: false },
    ],
    cta: "Start Explorer",
    ctaVariant: "gold" as const,
    highlighted: true,
  },
  {
    id: "lux",
    name: "Lux",
    tagline: "For luxury & business travelers",
    price: 49.99,
    period: "month",
    description: "White-glove planning with priority booking agent access when it launches.",
    color: "border-slate-200",
    headerBg: "bg-slate-50",
    features: [
      { label: "Everything in Explorer", included: true },
      { label: "Concierge-style planning", included: true },
      { label: "Luxury accommodation curation", included: true },
      { label: "Private transfer recommendations", included: true },
      { label: "Dedicated planning support", included: true },
      { label: "White-glove itinerary review", included: true },
      { label: "Priority AI booking agent access", included: true },
      { label: "Unlimited revisions", included: true },
      { label: "Group travel (up to 10)", included: true },
      { label: "Business travel optimization", included: true },
      { label: "Exclusive partner deals", included: true },
    ],
    cta: "Start Lux",
    ctaVariant: "outline" as const,
    highlighted: false,
  },
];

const FAQ = [
  {
    q: "Is there a free trial?",
    a: "Yes — you can use the basic planner completely free with one itinerary per month, no credit card required.",
  },
  {
    q: "What is the AI booking agent?",
    a: "The AI booking agent (coming soon) will automatically book flights, hotels, and activities based on your itinerary with a single payment authorization — available first to Lux plan members.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Absolutely. Cancel your subscription at any time from your account settings. No questions asked.",
  },
  {
    q: "What currencies are supported?",
    a: "Budget planning supports all major currencies. Billing is in USD.",
  },
  {
    q: "Is my payment data secure?",
    a: "All payments are processed via Stripe with full PCI compliance. We never store your card details.",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <div className="pt-24 pb-16 text-center px-4">
        <p className="text-[#bfa06e] text-sm font-semibold uppercase tracking-widest mb-4">
          Pricing
        </p>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 mb-5">
          Plans for every traveler
        </h1>
        <p className="text-slate-500 text-base sm:text-lg max-w-xl mx-auto">
          Start free. Upgrade for unlimited plans, deeper personalization, and future booking agent access.
        </p>
      </div>

      {/* Pricing cards */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`relative rounded-2xl border-2 ${tier.color} overflow-hidden flex flex-col ${
                tier.highlighted ? "shadow-2xl scale-[1.02]" : "shadow-sm"
              }`}
            >
              {tier.highlighted && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#bfa06e] to-[#cfba8f]" />
              )}

              {/* Header */}
              <div className={`${tier.headerBg} px-8 py-8`}>
                {tier.highlighted && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#bfa06e] rounded-full text-white text-xs font-semibold mb-4">
                    <Zap className="w-3 h-3" /> Most Popular
                  </div>
                )}
                <h2
                  className={`text-2xl font-bold mb-1 ${
                    tier.highlighted ? "text-white" : "text-slate-900"
                  }`}
                >
                  {tier.name}
                </h2>
                <p
                  className={`text-sm mb-6 ${
                    tier.highlighted ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {tier.tagline}
                </p>
                <div className="flex items-end gap-1">
                  <span
                    className={`text-5xl font-bold ${
                      tier.highlighted ? "text-white" : "text-slate-900"
                    }`}
                  >
                    ${tier.price}
                  </span>
                  <span
                    className={`text-sm pb-1.5 ${
                      tier.highlighted ? "text-slate-400" : "text-slate-400"
                    }`}
                  >
                    / {tier.period}
                  </span>
                </div>
                <p
                  className={`text-xs mt-3 leading-relaxed ${
                    tier.highlighted ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {tier.description}
                </p>
              </div>

              {/* Features */}
              <div className="px-8 py-6 flex-1">
                <ul className="space-y-3">
                  {tier.features.map((f) => (
                    <li key={f.label} className="flex items-center gap-3">
                      {f.included ? (
                        <Check className="w-4 h-4 text-[#bfa06e] shrink-0" />
                      ) : (
                        <X className="w-4 h-4 text-slate-200 shrink-0" />
                      )}
                      <span
                        className={`text-sm ${
                          f.included ? "text-slate-700" : "text-slate-300"
                        }`}
                      >
                        {f.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA */}
              <div className="px-8 pb-8">
                <Button
                  asChild
                  variant={tier.ctaVariant}
                  className="w-full"
                  size="lg"
                >
                  <Link href="/plan">{tier.cta}</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Free tier note */}
        <div className="text-center mt-8 text-sm text-slate-400">
          All plans include a free itinerary to get you started. No credit card required.
        </div>
      </div>

      {/* FAQ */}
      <div className="bg-[#faf8f3] py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-12">
            Frequently asked questions
          </h2>
          <div className="space-y-6">
            {FAQ.map((item) => (
              <div
                key={item.q}
                className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm"
              >
                <h3 className="font-semibold text-slate-900 mb-2">{item.q}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

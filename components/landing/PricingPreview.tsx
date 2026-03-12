"use client";

import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const TIERS = [
  {
    id: "basic",
    name: "Basic",
    price: 19.99,
    tagline: "For occasional travelers",
    features: [
      "3 AI itineraries per month",
      "Day-by-day trip planning",
      "Budget breakdown",
      "Accommodation suggestions",
      "Food & dining highlights",
      "Travel tips & packing list",
    ],
    cta: "Start Basic",
    highlighted: false,
  },
  {
    id: "mid",
    name: "Explorer",
    price: 29.99,
    tagline: "For frequent travelers",
    features: [
      "Unlimited AI itineraries",
      "Everything in Basic",
      "Deeper personalization",
      "Up to 5 itinerary revisions",
      "Multi-destination routing",
      "Priority question processing",
      "PDF export",
    ],
    cta: "Start Explorer",
    highlighted: true,
  },
  {
    id: "lux",
    name: "Lux",
    price: 49.99,
    tagline: "For luxury & business travelers",
    features: [
      "Everything in Explorer",
      "Concierge-style planning",
      "24-hour response support",
      "Luxury accommodation curation",
      "Private transfer recommendations",
      "Priority booking agent access",
      "White-glove itinerary review",
    ],
    cta: "Start Lux",
    highlighted: false,
  },
];

export default function PricingPreview() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <p className="text-[#bfa06e] text-sm font-semibold uppercase tracking-widest mb-4">
            Simple Pricing
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-5">
            Plans that fit{" "}
            <span className="gradient-text">how you travel</span>
          </h2>
          <p className="text-slate-500 text-lg max-w-xl mx-auto">
            Start free. Upgrade when you&apos;re ready for more.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {TIERS.map((tier, i) => (
            <motion.div
              key={tier.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`relative rounded-2xl p-8 flex flex-col ${
                tier.highlighted
                  ? "bg-slate-900 text-white shadow-2xl scale-[1.02]"
                  : "bg-white border border-slate-100 shadow-sm"
              }`}
            >
              {tier.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-[#bfa06e] rounded-full text-white text-xs font-semibold shadow-lg">
                  Most Popular
                </div>
              )}

              <div className="mb-6">
                <h3
                  className={`text-xl font-bold mb-1 ${
                    tier.highlighted ? "text-white" : "text-slate-900"
                  }`}
                >
                  {tier.name}
                </h3>
                <p
                  className={`text-sm ${
                    tier.highlighted ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {tier.tagline}
                </p>
              </div>

              <div className="mb-8">
                <span
                  className={`text-5xl font-bold ${
                    tier.highlighted ? "text-white" : "text-slate-900"
                  }`}
                >
                  ${tier.price}
                </span>
                <span
                  className={`text-sm ml-1 ${
                    tier.highlighted ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  / month
                </span>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        tier.highlighted ? "text-[#cfba8f]" : "text-[#bfa06e]"
                      }`}
                    />
                    <span
                      className={`text-sm ${
                        tier.highlighted ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Button
                asChild
                variant={tier.highlighted ? "gold" : "outline"}
                className="w-full"
              >
                <Link href="/pricing">
                  {tier.cta}
                </Link>
              </Button>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="text-center mt-10"
        >
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 text-[#bfa06e] text-sm font-medium hover:gap-3 transition-all"
          >
            See full pricing details
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

"use client";

import { motion } from "framer-motion";
import { MessageSquare, Sparkles, FileText, Rocket } from "lucide-react";

const STEPS = [
  {
    icon: MessageSquare,
    number: "01",
    title: "Tell us your dream",
    description:
      "Type what you're imagining — destination, style, dates, budget, travel companions. As much or as little as you know.",
    example: '"Plan a 7-day Japan trip with hiking, great food, and a $4,000 budget."',
  },
  {
    icon: Sparkles,
    number: "02",
    title: "We ask smart questions",
    description:
      "Voyanta asks a few targeted follow-up questions — one at a time — to fill in any gaps and understand your preferences.",
    example: '"How many people are traveling? Any kids joining?"',
  },
  {
    icon: FileText,
    number: "03",
    title: "Your itinerary is built",
    description:
      "In seconds, receive a full day-by-day itinerary with activities, food picks, accommodation suggestions, and a budget breakdown.",
    example: "Day 1 — Arrival in Tokyo: Senso-ji at dawn, Tsukiji breakfast, Shibuya at night...",
  },
  {
    icon: Rocket,
    number: "04",
    title: "Refine and go",
    description:
      "Adjust the pace, swap activities, or start fresh. Save, share, or export your itinerary. Book when ready.",
    example: "Toggle between Relaxed / Balanced / Packed pace modes",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <p className="text-[#bfa06e] text-sm font-semibold uppercase tracking-widest mb-4">
            Simple Process
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-5">
            From idea to itinerary{" "}
            <span className="gradient-text">in minutes</span>
          </h2>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            No more tab-hopping, spreadsheets, or comparison paralysis.
            Voyanta is a conversation — not a form.
          </p>
        </motion.div>

        <div className="relative">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-16 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-[#bfa06e]/30 to-transparent" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="relative"
              >
                {/* Step icon */}
                <div className="relative flex justify-center mb-8">
                  <div className="w-14 h-14 rounded-2xl bg-[#faf8f3] border border-[#dfd3b4] flex items-center justify-center shadow-sm">
                    <step.icon className="w-6 h-6 text-[#bfa06e]" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#bfa06e] text-white text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>

                <div className="text-center">
                  <h3 className="text-slate-900 font-semibold text-lg mb-3">
                    {step.title}
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-4">
                    {step.description}
                  </p>
                  <div className="bg-slate-50 rounded-xl p-3 text-left">
                    <p className="text-xs text-slate-400 font-mono italic leading-relaxed">
                      {step.example}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

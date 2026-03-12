"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Sarah M.",
    role: "Solo Traveler, New York",
    avatar: "SM",
    rating: 5,
    text: "I spent 3 minutes describing my Japan trip and got back the most detailed, thoughtful itinerary I've ever seen. Better than anything a travel agent gave me after an hour meeting.",
    destination: "Japan, 12 days",
  },
  {
    name: "James & Priya K.",
    role: "Honeymooners, London",
    avatar: "JP",
    rating: 5,
    text: "Planned our entire honeymoon in Amalfi in under 10 minutes. The AI picked up on every little preference — even that we wanted no beach clubs, only quiet coves.",
    destination: "Amalfi Coast, 9 days",
  },
  {
    name: "The Chen Family",
    role: "Family of 4, San Francisco",
    avatar: "CF",
    rating: 5,
    text: "Finally a travel planner that thinks about what works for kids. It flagged the right activities, gave us early morning plans when energy is high, and suggested a ryokan our kids still talk about.",
    destination: "Japan, 14 days",
  },
];

export default function Testimonials() {
  return (
    <section className="py-24 bg-[#faf8f3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-[#bfa06e] text-sm font-semibold uppercase tracking-widest mb-4">
            Traveler Stories
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-5">
            Real trips.{" "}
            <span className="gradient-text">Real results.</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100"
            >
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-[#bfa06e] text-[#bfa06e]" />
                ))}
              </div>

              {/* Text */}
              <p className="text-slate-700 text-sm leading-relaxed mb-6 italic">
                &ldquo;{t.text}&rdquo;
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#bfa06e]/20 flex items-center justify-center text-[#8d6f48] font-bold text-sm">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-slate-900 font-semibold text-sm">{t.name}</p>
                  <p className="text-slate-400 text-xs">{t.role}</p>
                </div>
                <div className="ml-auto">
                  <span className="text-xs text-[#bfa06e] font-medium bg-[#faf8f3] px-2 py-1 rounded-full">
                    {t.destination}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { motion } from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";

const PROMPTS = [
  {
    emoji: "🗼",
    label: "Cultural Immersion",
    prompt: "Plan my 7-day Japan trip with temples, great food, and hiking around Mt Fuji",
    tags: ["7 days", "Culture", "Food", "Adventure"],
  },
  {
    emoji: "🍕",
    label: "Foodie Adventure",
    prompt: "5-day Italy trip focused on food, wine, and markets in Rome and Florence",
    tags: ["5 days", "Food & Wine", "History"],
  },
  {
    emoji: "👨‍👩‍👧‍👦",
    label: "Family Journey",
    prompt: "Family trip to Bali for 10 days with 2 kids, mix of culture and beach time, $6000 budget",
    tags: ["10 days", "Family", "Beach", "Budget"],
  },
  {
    emoji: "💑",
    label: "Romantic Escape",
    prompt: "Honeymoon in Santorini and Athens, 8 days, luxury hotels, wine tasting, sunsets",
    tags: ["8 days", "Romance", "Luxury"],
  },
  {
    emoji: "🏔️",
    label: "Adventure Trip",
    prompt: "Hiking and adventure in Patagonia, Chile for 12 days, mid-range budget",
    tags: ["12 days", "Hiking", "Nature"],
  },
  {
    emoji: "🌴",
    label: "Tropical Retreat",
    prompt: "Relaxing beach vacation in Thailand, 9 days, mix of islands, massage, and local food",
    tags: ["9 days", "Beach", "Relaxing", "Food"],
  },
];

export default function SamplePrompts() {
  const router = useRouter();

  const handlePrompt = (prompt: string) => {
    sessionStorage.setItem("voyanta_initial_request", prompt);
    router.push("/plan");
  };

  return (
    <section className="py-24 bg-[#faf8f3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <p className="text-[#bfa06e] text-sm font-semibold uppercase tracking-widest mb-4">
            Try These
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-5">
            Find your{" "}
            <span className="gradient-text">trip style</span>
          </h2>
          <p className="text-slate-500 text-lg max-w-xl mx-auto">
            Click any of these to see how Voyanta plans your perfect trip.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PROMPTS.map((item, i) => (
            <motion.button
              key={item.prompt}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.07 }}
              onClick={() => handlePrompt(item.prompt)}
              className="group relative text-left p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-[#dfd3b4] transition-all duration-300 cursor-pointer"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="text-3xl w-12 h-12 rounded-xl bg-[#faf8f3] flex items-center justify-center shrink-0">
                  {item.emoji}
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#bfa06e] uppercase tracking-wide mb-1">
                    {item.label}
                  </p>
                  <p className="text-slate-700 text-sm font-medium leading-snug">
                    {item.prompt}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-2 py-0.5 rounded-full bg-[#f5f0e8] text-[#8d6f48]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-1 text-xs font-semibold text-[#bfa06e] group-hover:gap-2 transition-all">
                <MapPin className="w-3 h-3" />
                Plan this trip
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

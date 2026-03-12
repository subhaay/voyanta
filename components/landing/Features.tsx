"use client";

import { motion } from "framer-motion";
import {
  MessageCircle,
  Sparkles,
  Map,
  CalendarDays,
  Wallet,
  Users,
  Utensils,
  Star,
} from "lucide-react";

const FEATURES = [
  {
    icon: MessageCircle,
    title: "Conversational Planning",
    description:
      "Just describe your trip in plain English. No forms, no dropdowns. Voyanta asks smart follow-up questions — like a travel agent who actually listens.",
    color: "from-blue-500/20 to-blue-600/10",
    iconColor: "text-blue-400",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Personalization",
    description:
      "Your pace, your interests, your budget. Every itinerary is built from scratch around you — not recycled from a template.",
    color: "from-[#bfa06e]/25 to-[#bfa06e]/8",
    iconColor: "text-[#cfba8f]",
  },
  {
    icon: CalendarDays,
    title: "Day-by-Day Itinerary",
    description:
      "A full, structured plan with morning, afternoon, and evening activities — balanced and realistic for your pace.",
    color: "from-emerald-500/20 to-emerald-600/10",
    iconColor: "text-emerald-400",
  },
  {
    icon: Wallet,
    title: "Budget Intelligence",
    description:
      "Know exactly where your money goes. Voyanta breaks down flight, hotel, food, and activity costs with real estimates.",
    color: "from-violet-500/20 to-violet-600/10",
    iconColor: "text-violet-400",
  },
  {
    icon: Utensils,
    title: "Curated Food & Dining",
    description:
      "Restaurant picks, local dishes, market recommendations, and must-try experiences — all matched to your palate.",
    color: "from-orange-500/20 to-orange-600/10",
    iconColor: "text-orange-400",
  },
  {
    icon: Users,
    title: "Family & Group Ready",
    description:
      "Traveling with kids? Voyanta flags family-friendly activities, safe dining options, and age-appropriate pacing.",
    color: "from-pink-500/20 to-pink-600/10",
    iconColor: "text-pink-400",
  },
  {
    icon: Map,
    title: "Accommodation Suggestions",
    description:
      "Hotels, boutiques, ryokans, villas — curated to match your style, location preferences, and budget range.",
    color: "from-cyan-500/20 to-cyan-600/10",
    iconColor: "text-cyan-400",
  },
  {
    icon: Star,
    title: "Expert Travel Tips",
    description:
      "Local insights, transport hacks, cultural etiquette, and money-saving advice built into every itinerary.",
    color: "from-amber-500/20 to-amber-600/10",
    iconColor: "text-amber-400",
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function Features() {
  return (
    <section className="py-24 bg-slate-950 relative overflow-hidden">
      {/* Subtle divider glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-16 bg-gradient-to-b from-transparent to-[#bfa06e]/30" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-[#bfa06e] text-sm font-semibold uppercase tracking-widest mb-4">
            Everything You Need
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-5">
            Travel planning,{" "}
            <span className="gradient-text-gold">elevated</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Voyanta handles the complexity so you can focus on the joy of discovery.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {FEATURES.map((feature) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className="group relative p-6 rounded-2xl border border-white/5 bg-white/3 hover:border-white/10 hover:bg-white/5 transition-all duration-300"
            >
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}
              >
                <feature.icon className={`w-5 h-5 ${feature.iconColor}`} />
              </div>
              <h3 className="text-white font-semibold mb-2 text-sm">
                {feature.title}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

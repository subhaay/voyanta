"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, MapPin } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

const SAMPLE_PROMPTS = [
  "Plan my 7-day Japan trip with great food and hiking",
  "Romantic Paris getaway for 5 days under $5,000",
  "Family-friendly Italy trip with two kids, 10 days",
  "Solo adventure in Southeast Asia, flexible budget",
  "Luxury Maldives honeymoon for one week",
  "Cultural Morocco trip for two, 8 days",
];

const DESTINATIONS = [
  { name: "Tokyo", emoji: "🗼" },
  { name: "Amalfi", emoji: "🌊" },
  { name: "Kyoto", emoji: "⛩️" },
  { name: "Paris", emoji: "🗺️" },
  { name: "Bali", emoji: "🌴" },
  { name: "Santorini", emoji: "🏛️" },
];

export default function Hero() {
  const router = useRouter();
  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (text: string) => {
    if (!text.trim()) return;
    sessionStorage.setItem("voyanta_initial_request", text);
    router.push("/plan");
  };

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-slate-900">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-800" />

      {/* Subtle grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Glow effects */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[#bfa06e]/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center pt-24 pb-20">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#bfa06e]/25 bg-[#bfa06e]/8 text-[#cfba8f] text-sm font-medium mb-8"
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI-Powered Travel Planning
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-[1.08] tracking-tight mb-6"
        >
          Your dream trip,{" "}
          <span className="gradient-text-gold">planned for you.</span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10 px-2 sm:px-0"
        >
          Describe your ideal trip in plain language. Voyanta asks the right questions,
          understands your style, and builds a personalized itinerary — like a concierge who actually listens.
        </motion.p>

        {/* Main input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="max-w-2xl mx-auto mb-6"
        >
          <div
            className={`relative rounded-2xl transition-all duration-300 ${
              isFocused
                ? "shadow-[0_0_0_2px_rgba(191,160,110,0.5),0_20px_60px_rgba(0,0,0,0.4)]"
                : "shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
            }`}
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center bg-white/95 rounded-2xl overflow-hidden">
              <div className="flex items-center flex-1">
                <MapPin className="shrink-0 ml-4 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit(inputValue)}
                  placeholder="Plan my 7-day Japan trip with hiking, great food..."
                  className="flex-1 px-4 py-4 text-slate-700 placeholder:text-slate-400 text-sm sm:text-base bg-transparent outline-none"
                />
              </div>
              <Button
                size="lg"
                onClick={() => handleSubmit(inputValue)}
                className="m-2 rounded-xl shrink-0 gap-2 justify-center"
              >
                Plan My Trip
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Sample prompts */}
          <div className="flex flex-wrap gap-2 mt-4 justify-center">
            {SAMPLE_PROMPTS.slice(0, 3).map((prompt, i) => (
              <button
                key={prompt}
                onClick={() => {
                  setInputValue(prompt);
                  handleSubmit(prompt);
                }}
                className={`text-xs text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-full border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 transition-all text-left whitespace-normal sm:whitespace-nowrap max-w-[280px] sm:max-w-none${i === 2 ? " hidden sm:inline-flex" : ""}`}
              >
                {prompt}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Destination chips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="flex flex-wrap gap-3 justify-center"
        >
          {DESTINATIONS.map((dest, i) => (
            <motion.button
              key={dest.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + i * 0.05 }}
              onClick={() => handleSubmit(`Plan a trip to ${dest.name}`)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl glass text-white/80 hover:text-white text-sm hover:bg-white/10 transition-all"
            >
              <span>{dest.emoji}</span>
              <span>{dest.name}</span>
            </motion.button>
          ))}
        </motion.div>

        {/* Trust line */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 text-sm text-slate-500"
        >
          No signup required to plan • Takes about 2 minutes
        </motion.p>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-500"
      >
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-6 h-10 rounded-full border border-white/10 flex items-start justify-center pt-2"
        >
          <div className="w-1 h-2 rounded-full bg-white/30" />
        </motion.div>
      </motion.div>
    </section>
  );
}

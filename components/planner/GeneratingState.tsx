"use client";

import { motion } from "framer-motion";
import { Globe, MapPin, CalendarDays, Utensils, Hotel } from "lucide-react";

const STEPS = [
  { icon: Globe, label: "Understanding your travel style..." },
  { icon: MapPin, label: "Researching your destination..." },
  { icon: CalendarDays, label: "Building day-by-day activities..." },
  { icon: Utensils, label: "Curating food experiences..." },
  { icon: Hotel, label: "Selecting accommodations..." },
];

export default function GeneratingState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      {/* Animated globe */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        className="w-20 h-20 rounded-full bg-gradient-to-br from-[#bfa06e]/20 to-[#cfba8f]/10 border border-[#bfa06e]/25 flex items-center justify-center mb-8 shadow-lg"
      >
        <Globe className="w-10 h-10 text-[#bfa06e]" />
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-slate-900 mb-2"
      >
        Crafting your itinerary
      </motion.h2>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-slate-500 text-sm mb-12 max-w-xs"
      >
        Thinking through every detail of your perfect trip...
      </motion.p>

      {/* Steps */}
      <div className="space-y-4 w-full max-w-sm">
        {STEPS.map((step, i) => (
          <motion.div
            key={step.label}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.4, duration: 0.4 }}
            className="flex items-center gap-3 text-left"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.4 + 0.1, type: "spring" }}
              className="w-8 h-8 rounded-lg bg-[#faf8f3] border border-[#dfd3b4] flex items-center justify-center shrink-0"
            >
              <step.icon className="w-4 h-4 text-[#bfa06e]" />
            </motion.div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.4 + 0.2 }}
              className="text-sm text-slate-600"
            >
              {step.label}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.4 + 0.5 }}
              className="ml-auto w-4 h-4 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* Loading bar */}
      <div className="w-full max-w-sm mt-10">
        <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#bfa06e] to-[#cfba8f] rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 2.5, ease: "easeInOut" }}
          />
        </div>
      </div>
    </div>
  );
}

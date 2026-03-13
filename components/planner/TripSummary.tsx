"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  PlaneTakeoff,
  Calendar,
  Wallet,
  Users,
  Zap,
  Hotel,
  Heart,
} from "lucide-react";
import type { TripPreferences } from "@/types";
import { formatCurrency, getTravelerSummary } from "@/lib/utils";

interface TripSummaryProps {
  preferences: TripPreferences;
  progress: number;
}

export default function TripSummary({ preferences, progress }: TripSummaryProps) {
  const items = [
    {
      icon: MapPin,
      label: "Destination",
      value: preferences.destination ?? (preferences.destinationFlexible ? "Open to suggestions" : undefined),
    },
    {
      icon: PlaneTakeoff,
      label: "Flying from",
      value: preferences.departureCity ?? undefined,
    },
    {
      icon: Calendar,
      label: "When",
      value: preferences.dates?.startDate
        ? `${preferences.dates.startDate}${preferences.dates.endDate ? ` → ${preferences.dates.endDate}` : ""}`
        : preferences.dates?.preferredMonth
        ? `${preferences.dates.preferredMonth}${preferences.dates.duration ? `, ${preferences.dates.duration} days` : ""}`
        : preferences.dates?.duration
        ? `${preferences.dates.duration} days`
        : undefined,
    },
    {
      icon: Wallet,
      label: "Budget",
      value: preferences.budget?.amount
        ? formatCurrency(preferences.budget.amount, preferences.budget.currency)
        : undefined,
    },
    {
      icon: Users,
      label: "Travelers",
      value: preferences.travelers
        ? getTravelerSummary(
            preferences.travelers.adults,
            preferences.travelers.children?.length ?? 0
          )
        : undefined,
    },
    {
      icon: Zap,
      label: "Pace",
      value: preferences.pace
        ? preferences.pace.charAt(0).toUpperCase() + preferences.pace.slice(1)
        : undefined,
    },
    {
      icon: Hotel,
      label: "Stay",
      value: preferences.accommodation
        ? preferences.accommodation
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ")
        : undefined,
    },
    {
      icon: Heart,
      label: "Style",
      value:
        preferences.styles && preferences.styles.length > 0
          ? preferences.styles
              .slice(0, 3)
              .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
              .join(", ")
          : undefined,
    },
  ].filter((item) => item.value !== undefined);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-slate-50">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-900">Your Trip</h3>
          <span className="text-xs text-slate-500">{progress}% complete</span>
        </div>
        {/* Progress bar */}
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#bfa06e] to-[#cfba8f] rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Details */}
      <div className="p-5">
        <AnimatePresence>
          {items.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-4"
            >
              <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-3">
                <MapPin className="w-5 h-5 text-slate-300" />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Your trip details will appear here as we chat
              </p>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-md bg-[#faf8f3] flex items-center justify-center shrink-0 mt-0.5">
                    <item.icon className="w-3.5 h-3.5 text-[#bfa06e]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400 mb-0.5">{item.label}</p>
                    <p className="text-sm text-slate-700 font-medium truncate">
                      {item.value}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer hint */}
      {items.length > 0 && progress < 90 && (
        <div className="px-5 pb-4">
          <p className="text-xs text-slate-400 text-center">
            Keep chatting to complete your itinerary
          </p>
        </div>
      )}
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import {
  MapPin,
  Calendar,
  Users,
  Wallet,
  Share2,
  Download,
  BookmarkPlus,
  ArrowLeft,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Itinerary } from "@/types";
import { formatCurrency, getTravelerSummary } from "@/lib/utils";

interface ItineraryHeaderProps {
  itinerary: Itinerary;
  pace: "relaxed" | "balanced" | "packed";
  onPaceChange: (pace: "relaxed" | "balanced" | "packed") => void;
}

const PACE_OPTIONS = [
  { value: "relaxed" as const, label: "Relaxed", icon: "🌿" },
  { value: "balanced" as const, label: "Balanced", icon: "⚖️" },
  { value: "packed" as const, label: "Packed", icon: "⚡" },
];

export default function ItineraryHeader({
  itinerary,
  pace,
  onPaceChange,
}: ItineraryHeaderProps) {
  const travelers = itinerary.preferences.travelers;
  const budget = itinerary.preferences.budget;
  const dates = itinerary.preferences.dates;

  return (
    <div className="relative bg-slate-900 text-white overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#bfa06e]/6 rounded-full blur-[80px]" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10">
        {/* Back link — hidden in PDF */}
        <Link
          href="/plan"
          className="no-print inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-8 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Plan another trip
        </Link>

        {/* Title area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-start gap-3 mb-2">
            <Badge variant="default" className="bg-[#bfa06e]/90 text-white border-0">
              AI Generated
            </Badge>
            {(itinerary.preferences.travelers?.children?.length ?? 0) > 0 && (
                <Badge variant="secondary" className="bg-white/10 text-white border-0">
                  Family-Friendly
                </Badge>
              )}
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 leading-tight">
            {itinerary.title}
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
            {itinerary.tagline}
          </p>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="grid grid-cols-2 sm:flex sm:flex-wrap gap-4 sm:gap-6 mt-8 mb-8"
        >
          {[
            {
              icon: MapPin,
              label: "Destination",
              value: itinerary.destination,
            },
            {
              icon: Calendar,
              label: "Duration",
              value: dates?.duration
                ? `${dates.duration} days`
                : `${itinerary.duration} days`,
            },
            ...(travelers
              ? [
                  {
                    icon: Users,
                    label: "Travelers",
                    value: getTravelerSummary(
                      travelers.adults,
                      travelers.children?.length ?? 0
                    ),
                  },
                ]
              : []),
            ...(budget
              ? [
                  {
                    icon: Wallet,
                    label: "Budget",
                    value: formatCurrency(budget.amount, budget.currency),
                  },
                ]
              : []),
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-2">
              <stat.icon className="w-4 h-4 text-[#bfa06e]" />
              <div>
                <p className="text-xs text-slate-500">{stat.label}</p>
                <p className="text-sm font-semibold text-white">{stat.value}</p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Pace toggle — hidden in PDF */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="no-print flex flex-wrap items-center gap-3 mb-6"
        >
          <span className="text-xs text-slate-400 font-medium uppercase tracking-wide flex items-center gap-1">
            <Clock className="w-3 h-3" /> Pace:
          </span>
          <div className="flex gap-1 p-1 bg-white/5 rounded-xl border border-white/10">
            {PACE_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => onPaceChange(option.value)}
                className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                  pace === option.value
                    ? "bg-[#bfa06e] text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <span>{option.icon}</span>
                {option.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex flex-wrap gap-3"
        >
          <Button variant="dark-outline" size="sm" className="no-print gap-2">
            <BookmarkPlus className="w-4 h-4" />
            Save Trip
          </Button>
          <Button variant="dark-outline" size="sm" className="no-print gap-2">
            <Share2 className="w-4 h-4" />
            Share
          </Button>
          <Button
            variant="dark-outline"
            size="sm"
            className="no-print gap-2 hover:bg-[#bfa06e] hover:border-[#bfa06e] hover:text-white transition-colors"
            onClick={() => window.print()}
          >
            <Download className="w-4 h-4" />
            Export PDF
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  MapPin,
  Utensils,
  Hotel,
  Lightbulb,
  Package,
  ArrowRightLeft,
  Baby,
} from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import ItineraryHeader from "@/components/results/ItineraryHeader";
import DayCard from "@/components/results/DayCard";
import BudgetPanel from "@/components/results/BudgetPanel";
import BookingCTA from "@/components/results/BookingCTA";
import type { Itinerary } from "@/types";

export default function ResultsPage() {
  const router = useRouter();
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [pace, setPace] = useState<"relaxed" | "balanced" | "packed">("balanced");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem("voyanta_itinerary");
    if (!stored) {
      router.push("/plan");
      return;
    }
    try {
      const data = JSON.parse(stored);
      // Rehydrate dates
      data.createdAt = new Date(data.createdAt);
      data.days.forEach((d: Itinerary["days"][number]) => {
        // ensure ids are present
      });
      setItinerary(data);
      setPace(data.pace ?? "balanced");
    } catch {
      router.push("/plan");
    } finally {
      setLoading(false);
    }
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf8f3]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-2 border-[#bfa06e] border-t-transparent animate-spin" />
          <p className="text-slate-500 text-sm">Loading your itinerary...</p>
        </div>
      </div>
    );
  }

  if (!itinerary) return null;

  // Filter days based on pace
  const visibleDays =
    pace === "relaxed"
      ? itinerary.days.map((d) => ({
          ...d,
          morning: d.morning.slice(0, 1),
          afternoon: d.afternoon.slice(0, 1),
        }))
      : pace === "packed"
      ? itinerary.days
      : itinerary.days.map((d) => ({
          ...d,
          morning: d.morning.slice(0, 2),
          afternoon: d.afternoon.slice(0, 2),
        }));

  return (
    <div className="min-h-screen bg-[#faf8f3]">
      <div className="no-print"><Navbar /></div>

      {/* Hero header */}
      <div className="pt-16 print:pt-0">
        <ItineraryHeader
          itinerary={itinerary}
          pace={pace}
          onPaceChange={setPace}
        />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="results-grid grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Overview */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#faf8f3] border border-[#dfd3b4] flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-[#bfa06e]" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Trip Overview</h2>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed mb-5">
                {itinerary.overview}
              </p>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">
                Trip Highlights
              </h4>
              <ul className="space-y-2">
                {itinerary.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm text-slate-600">
                    <Star className="w-4 h-4 text-[#bfa06e] shrink-0 mt-0.5" />
                    {h}
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Day by Day */}
            <div>
              <div className="flex items-center gap-2 mb-5">
                <h2 className="text-xl font-bold text-slate-900">
                  Day-by-Day Itinerary
                </h2>
                <span className="text-sm text-slate-400">
                  ({visibleDays.length} days)
                </span>
              </div>
              <AnimatePresence>
                <div className="space-y-4">
                  {visibleDays.map((day, i) => (
                    <DayCard key={`${day.day}-${pace}`} day={day} index={i} />
                  ))}
                </div>
              </AnimatePresence>
            </div>

            {/* Family notes */}
            {itinerary.familyNotes && itinerary.familyNotes.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-pink-50 rounded-2xl border border-pink-100 p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center">
                    <Baby className="w-5 h-5 text-pink-500" />
                  </div>
                  <h3 className="font-bold text-slate-900">Family Travel Notes</h3>
                </div>
                <ul className="space-y-2">
                  {itinerary.familyNotes.map((note) => (
                    <li key={note} className="flex items-start gap-2 text-sm text-slate-600">
                      <span className="text-pink-400 mt-0.5">•</span>
                      {note}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {/* Alternative options */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center">
                  <ArrowRightLeft className="w-5 h-5 text-violet-500" />
                </div>
                <h3 className="font-bold text-slate-900">Alternative Options</h3>
              </div>
              <div className="space-y-3">
                {itinerary.alternativeOptions.map((alt) => (
                  <div
                    key={alt.id}
                    className="flex gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-violet-500 capitalize">
                        {alt.type[0].toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 mb-1">
                        {alt.title}
                      </p>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {alt.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Booking CTA — hidden in PDF */}
            <div className="no-print"><BookingCTA /></div>
          </div>

          {/* Sidebar */}
          <div className="results-sidebar space-y-6">
            {/* Budget */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <BudgetPanel budget={itinerary.budgetBreakdown} />
            </motion.div>

            {/* Accommodation */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-50">
                <div className="flex items-center gap-2">
                  <Hotel className="w-4 h-4 text-[#bfa06e]" />
                  <h3 className="font-bold text-slate-900 text-sm">
                    Where to Stay
                  </h3>
                </div>
              </div>
              <div className="divide-y divide-slate-50">
                {itinerary.accommodation.map((hotel) => (
                  <div key={hotel.id} className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <p className="font-semibold text-slate-800 text-sm">
                          {hotel.name}
                        </p>
                        <p className="text-xs text-[#bfa06e] font-medium">
                          {hotel.area}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-full shrink-0">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span className="text-xs font-semibold text-amber-700">
                          {hotel.rating}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mb-2">{hotel.priceRange}</p>
                    <ul className="space-y-1">
                      {hotel.highlights.slice(0, 3).map((h) => (
                        <li key={h} className="text-xs text-slate-500 flex items-center gap-1.5">
                          <span className="w-1 h-1 rounded-full bg-[#bfa06e] shrink-0" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Food highlights */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-50">
                <div className="flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-[#bfa06e]" />
                  <h3 className="font-bold text-slate-900 text-sm">
                    Food Highlights
                  </h3>
                </div>
              </div>
              <div className="p-5 space-y-4">
                {itinerary.foodHighlights.map((food) => (
                  <div key={food.id} className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                      <span className="text-sm">
                        {food.type === "restaurant"
                          ? "🍽️"
                          : food.type === "market"
                          ? "🏪"
                          : food.type === "dish"
                          ? "🥢"
                          : "✨"}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold text-slate-800">
                          {food.name}
                        </p>
                        {food.mustTry && (
                          <span className="text-xs px-1.5 py-0.5 bg-[#faf8f3] text-[#8d6f48] rounded-full font-medium">
                            Must try
                          </span>
                        )}
                        <span className="text-xs text-slate-400">{food.priceRange}</span>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {food.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Travel tips */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-50">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <h3 className="font-bold text-slate-900 text-sm">Travel Tips</h3>
                </div>
              </div>
              <div className="p-5 space-y-3">
                {itinerary.travelTips.map((tip) => (
                  <div key={tip.id} className="flex gap-3">
                    <span className="text-xs font-semibold px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded capitalize shrink-0 h-fit mt-0.5">
                      {tip.category}
                    </span>
                    <p className="text-xs text-slate-600 leading-relaxed">{tip.tip}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Packing list */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.45 }}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-50">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-blue-500" />
                  <h3 className="font-bold text-slate-900 text-sm">Packing List</h3>
                </div>
              </div>
              <div className="p-5 space-y-4">
                {itinerary.packingSuggestions.map((cat) => (
                  <div key={cat.category}>
                    <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide mb-2">
                      {cat.category}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.items.map((item) => (
                        <span
                          key={item}
                          className="text-xs px-2.5 py-1 bg-slate-50 border border-slate-100 text-slate-600 rounded-full"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="no-print"><Footer /></div>
    </div>
  );
}

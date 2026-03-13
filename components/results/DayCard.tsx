"use client";

import { motion } from "framer-motion";
import { Sunrise, Sun, Sunset, Lightbulb, Utensils, BedDouble } from "lucide-react";
import type { DayPlan, Activity } from "@/types";
import { cn } from "@/lib/utils";

interface DayCardProps {
  day: DayPlan;
  index: number;
}

function ActivityItem({ activity }: { activity: Activity }) {
  return (
    <div className="flex gap-3 py-3 border-b border-slate-50 last:border-0">
      <div className="w-1 h-full min-h-[40px] rounded-full bg-[#bfa06e]/20 shrink-0 mt-1" />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h5 className="text-sm font-semibold text-slate-800 leading-tight">
            {activity.name}
          </h5>
          {activity.duration && (
            <span className="text-xs text-slate-400 shrink-0 whitespace-nowrap">
              {activity.duration}
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          {activity.description}
        </p>
        {activity.tip && (
          <div className="flex items-start gap-1.5 mt-2 p-2 bg-amber-50 rounded-lg border border-amber-100">
            <Lightbulb className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700">{activity.tip}</p>
          </div>
        )}
        {activity.cost && (
          <span className="inline-block mt-1.5 text-xs text-emerald-600 font-medium">
            {activity.cost}
          </span>
        )}
      </div>
    </div>
  );
}

const TIME_BLOCKS = [
  { key: "morning" as const, label: "Morning", icon: Sunrise, color: "text-amber-500" },
  { key: "afternoon" as const, label: "Afternoon", icon: Sun, color: "text-orange-500" },
  { key: "evening" as const, label: "Evening", icon: Sunset, color: "text-rose-500" },
];

export default function DayCard({ day, index }: DayCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
      className="day-card bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
    >
      {/* Day header */}
      <div className="px-6 py-5 border-b border-slate-50 bg-gradient-to-r from-slate-50 to-white">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#bfa06e] flex flex-col items-center justify-center shrink-0 shadow-sm">
              <span className="text-white text-xs font-medium">Day</span>
              <span className="text-white text-lg font-bold leading-none">{day.day}</span>
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg leading-tight">
                {day.title.replace(/^Day \d+ — /, "")}
              </h3>
              <p className="text-sm text-[#bfa06e] font-medium mt-0.5">
                {day.location}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Activities */}
      <div className="divide-y divide-slate-50">
        {TIME_BLOCKS.map(({ key, label, icon: Icon, color }) => {
          const activities = day[key];
          if (!activities || activities.length === 0) return null;
          return (
            <div key={key} className="px-6 py-4">
              <div className="flex items-center gap-2 mb-3">
                <Icon className={cn("w-4 h-4", color)} />
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  {label}
                </span>
              </div>
              <div>
                {activities.map((activity) => (
                  <ActivityItem key={activity.id} activity={activity} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer — local tip & meal */}
      {(day.localTip || day.mealHighlight || day.overnightStay) && (
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
          <div className="flex flex-wrap gap-4">
            {day.mealHighlight && (
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Utensils className="w-3.5 h-3.5 text-[#bfa06e]" />
                <span>
                  <span className="font-semibold">Meal highlight:</span> {day.mealHighlight}
                </span>
              </div>
            )}
            {day.overnightStay && (
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  <span className="font-semibold">Staying at:</span> {day.overnightStay}
                </span>
              </div>
            )}
          </div>
          {day.localTip && (
            <div className="flex items-start gap-2 mt-3 p-3 bg-white rounded-xl border border-slate-100">
              <Lightbulb className="w-3.5 h-3.5 text-[#bfa06e] shrink-0 mt-0.5" />
              <p className="text-xs text-slate-600 leading-relaxed">{day.localTip}</p>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

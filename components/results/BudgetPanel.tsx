"use client";

import { motion } from "framer-motion";
import { Wallet, Plane, Hotel, Utensils, Ticket, Car, ShoppingBag } from "lucide-react";
import type { BudgetBreakdown } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface BudgetPanelProps {
  budget: BudgetBreakdown;
}

const CATEGORY_ICONS = {
  flights: Plane,
  accommodation: Hotel,
  food: Utensils,
  activities: Ticket,
  transport: Car,
  misc: ShoppingBag,
};

export default function BudgetPanel({ budget }: BudgetPanelProps) {
  const categories = [
    { key: "flights" as const, label: "Flights", data: budget.flights },
    { key: "accommodation" as const, label: "Accommodation", data: budget.accommodation },
    { key: "food" as const, label: "Food & Dining", data: budget.food },
    { key: "activities" as const, label: "Activities", data: budget.activities },
    { key: "transport" as const, label: "Local Transport", data: budget.transport },
    { key: "misc" as const, label: "Misc & Shopping", data: budget.misc },
  ].filter((c) => c.data);

  const total = categories.reduce((sum, c) => sum + (c.data?.estimated ?? 0), 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-slate-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Budget Snapshot</h3>
            <p className="text-xs text-slate-500">
              Estimated total:{" "}
              <span className="font-semibold text-emerald-600">
                {formatCurrency(total, budget.currency)}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="p-6 space-y-4">
        {categories.map(({ key, label, data }, i) => {
          if (!data) return null;
          const pct = Math.round((data.estimated / total) * 100);
          const Icon = CATEGORY_ICONS[key];
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-slate-400" />
                  <span className="text-sm text-slate-600">{label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{pct}%</span>
                  <span className="text-sm font-semibold text-slate-800">
                    {formatCurrency(data.estimated, budget.currency)}
                  </span>
                </div>
              </div>
              {/* Bar */}
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#bfa06e] to-[#cfba8f]"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${pct}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.06 + 0.2 }}
                />
              </div>
              <p className="text-xs text-slate-400 mt-1">{data.note}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Total */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
        <div className="flex justify-between items-center">
          <span className="text-sm font-semibold text-slate-700">Your Budget</span>
          <div className="text-right">
            <p className="text-xl font-bold text-slate-900">
              {formatCurrency(budget.total, budget.currency)}
            </p>
            {total < budget.total && (
              <p className="text-xs text-emerald-600 font-medium">
                ~{formatCurrency(budget.total - total, budget.currency)} to spare
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

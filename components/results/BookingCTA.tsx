"use client";

import { motion } from "framer-motion";
import { Rocket, Plane, Hotel, Ticket, Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * BookingCTA — Future booking agent upsell section.
 *
 * @future When the AI booking agent is implemented, this component will:
 * 1. Trigger user authentication
 * 2. Collect payment authorization
 * 3. Hand off to the booking agent with the full itinerary
 * 4. Show real-time booking status (flights, hotels, activities)
 *
 * Integration point: BookingAuthorization type in @/types
 */
export default function BookingCTA() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="relative bg-slate-900 rounded-2xl overflow-hidden"
    >
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#bfa06e]/8 rounded-full blur-[60px]" />

      <div className="relative px-8 py-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#bfa06e]/30 bg-[#bfa06e]/10 text-[#cfba8f] text-xs font-semibold mb-6">
          <Rocket className="w-3.5 h-3.5" />
          Coming Soon — AI Booking Agent
        </div>

        <h3 className="text-2xl font-bold text-white mb-3">
          Book your entire trip with one click
        </h3>
        <p className="text-slate-400 text-sm leading-relaxed mb-8 max-w-md">
          Voyanta&apos;s upcoming AI booking agent will handle flights, hotels, and activities
          automatically — using your itinerary and a single payment authorization.
          No browser tabs. No comparison paralysis.
        </p>

        {/* What it will book */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { icon: Plane, label: "Flights", desc: "Best price, right times" },
            { icon: Hotel, label: "Hotels", desc: "Matched to your style" },
            { icon: Ticket, label: "Activities", desc: "Pre-reserved, no waiting" },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/8"
            >
              <div className="w-9 h-9 rounded-lg bg-[#bfa06e]/15 flex items-center justify-center shrink-0">
                <item.icon className="w-4.5 h-4.5 text-[#cfba8f]" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold">{item.label}</p>
                <p className="text-slate-500 text-xs">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Trust badges */}
        <div className="flex items-center gap-2 mb-6 text-slate-400 text-xs">
          <Shield className="w-3.5 h-3.5 text-emerald-500" />
          <span>Secure payment authorization — you approve every booking before it&apos;s made</span>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            className="gap-2 opacity-80 cursor-not-allowed"
            disabled
          >
            <Rocket className="w-4 h-4" />
            Unlock Booking Agent
          </Button>
          <Button variant="dark-outline" className="gap-2">
            Join the waitlist
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>

        <p className="text-xs text-slate-600 mt-4">
          Available in Lux plan. Launching later this year.
        </p>
      </div>
    </motion.div>
  );
}

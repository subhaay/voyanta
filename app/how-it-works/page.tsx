import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import HowItWorks from "@/components/landing/HowItWorks";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-24 pb-8 text-center px-4">
        <p className="text-[#bfa06e] text-sm font-semibold uppercase tracking-widest mb-4">
          The Process
        </p>
        <h1 className="text-5xl font-bold text-slate-900 mb-5">
          How Voyanta works
        </h1>
        <p className="text-slate-500 text-lg max-w-xl mx-auto">
          From a simple description to a polished itinerary — here&apos;s exactly how we do it.
        </p>
      </div>
      <HowItWorks />
      <div className="py-16 text-center bg-[#faf8f3]">
        <h2 className="text-3xl font-bold text-slate-900 mb-4">
          Ready to plan your trip?
        </h2>
        <p className="text-slate-500 mb-8">
          It takes about 2 minutes. No signup required.
        </p>
        <Button asChild size="xl">
          <Link href="/plan">Start Planning</Link>
        </Button>
      </div>
      <Footer />
    </div>
  );
}

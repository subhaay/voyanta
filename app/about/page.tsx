import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { Globe, Heart, Zap, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const VALUES = [
  {
    icon: Globe,
    title: "Travel-first thinking",
    description:
      "Every feature is designed around the traveler, not technology. We start with what makes a trip great.",
  },
  {
    icon: Heart,
    title: "Genuinely personal",
    description:
      "No two itineraries are alike. We believe great travel planning is as individual as the person doing it.",
  },
  {
    icon: Zap,
    title: "Effortlessly fast",
    description:
      "Planning a trip should be exciting, not exhausting. We removed every unnecessary step and form.",
  },
  {
    icon: Shield,
    title: "Trust by design",
    description:
      "You're making real decisions about real money and real time. We take that responsibility seriously.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <div className="pt-28 pb-16 px-4 bg-slate-900 text-white text-center">
        <div className="max-w-3xl mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-[#bfa06e]/20 flex items-center justify-center mx-auto mb-8">
            <Globe className="w-8 h-8 text-[#bfa06e]" />
          </div>
          <h1 className="text-5xl font-bold mb-5">We believe travel planning<br />should feel like travel itself</h1>
          <p className="text-slate-400 text-lg leading-relaxed max-w-2xl mx-auto">
            Voyanta was built because we kept spending more time in spreadsheets than daydreaming.
            We wanted a tool that felt like talking to a well-traveled friend — not filling out an insurance form.
          </p>
        </div>
      </div>

      {/* Mission */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-5">Our mission</h2>
          <p className="text-slate-600 text-lg leading-relaxed max-w-2xl mx-auto">
            To make premium travel planning accessible to everyone — not just those who can afford
            a personal travel agent. Voyanta gives every traveler the experience of a thoughtful,
            knowledgeable concierge.
          </p>
        </div>

        {/* Values */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-20">
          {VALUES.map((value) => (
            <div
              key={value.title}
              className="p-8 rounded-2xl border border-slate-100 bg-[#faf8f3]"
            >
              <div className="w-12 h-12 rounded-xl bg-[#bfa06e]/15 flex items-center justify-center mb-5">
                <value.icon className="w-6 h-6 text-[#bfa06e]" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">{value.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{value.description}</p>
            </div>
          ))}
        </div>

        {/* The future */}
        <div className="text-center py-16 border-t border-slate-100">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            Where we&apos;re going
          </h2>
          <p className="text-slate-500 text-lg leading-relaxed max-w-2xl mx-auto mb-8">
            We&apos;re just getting started. The itinerary is phase one. The AI booking agent — which
            will actually handle flights, hotels, and activities with your authorization — is what
            we&apos;re building next. Our vision is a world where planning a trip is as easy as telling
            a friend about your dream.
          </p>
          <Button asChild size="lg">
            <Link href="/plan">Start planning your dream trip</Link>
          </Button>
        </div>
      </div>

      <Footer />
    </div>
  );
}

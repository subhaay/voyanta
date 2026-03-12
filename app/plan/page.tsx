"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, ArrowLeft, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import ChatBubble, { TypingIndicator } from "@/components/planner/ChatBubble";
import QuickReplies from "@/components/planner/QuickReplies";
import ChatInput from "@/components/planner/ChatInput";
import TripSummary from "@/components/planner/TripSummary";
import GeneratingState from "@/components/planner/GeneratingState";
import { usePlanner } from "@/hooks/usePlanner";
import { cn } from "@/lib/utils";

export default function PlanPage() {
  const router = useRouter();
  const { state, startPlanner, submitInitialRequest, answerQuestion, getProgress, reset } =
    usePlanner();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [initialRequest, setInitialRequest] = useState<string | null>(null);

  // Load any request passed from the landing page
  useEffect(() => {
    const stored = sessionStorage.getItem("voyanta_initial_request");
    if (stored) {
      sessionStorage.removeItem("voyanta_initial_request");
      setInitialRequest(stored);
    }
  }, []);

  // Start planner on mount
  useEffect(() => {
    if (!hasStarted) {
      setHasStarted(true);
      startPlanner();
    }
  }, [hasStarted, startPlanner]);

  // Auto-submit stored initial request after welcome message
  useEffect(() => {
    if (
      initialRequest &&
      state.messages.length > 0 &&
      state.messages[state.messages.length - 1].role === "assistant" &&
      state.phase === "collecting" &&
      state.questionHistory.length === 0 &&
      !state.isTyping
    ) {
      const req = initialRequest;
      setInitialRequest(null);
      submitInitialRequest(req);
    }
  }, [initialRequest, state.messages, state.phase, state.questionHistory, state.isTyping, submitInitialRequest]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.messages, state.isTyping]);

  // Navigate to results when complete
  useEffect(() => {
    if (state.phase === "complete") {
      const timer = setTimeout(() => {
        router.push("/results");
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [state.phase, router]);

  const progress = getProgress();

  const handleAnswer = (answer: string) => {
    if (!state.currentQuestion) return;
    answerQuestion(answer, state.currentQuestion.id);
  };

  if (state.phase === "generating" || state.phase === "complete") {
    return (
      <div className="min-h-screen bg-[#faf8f3] flex flex-col">
        {/* Minimal header */}
        <header className="border-b border-slate-100 bg-white px-4 py-3 flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-[#bfa06e]/15 flex items-center justify-center">
            <Globe className="w-4 h-4 text-[#bfa06e]" />
          </div>
          <span className="font-semibold text-slate-900 text-sm">Voyanta</span>
        </header>
        <div className="flex-1 flex items-center justify-center">
          <GeneratingState />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f3] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-100 bg-white/95 backdrop-blur-sm px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="w-7 h-7 rounded-lg bg-[#bfa06e]/15 flex items-center justify-center">
            <Globe className="w-4 h-4 text-[#bfa06e]" />
          </div>
          <span className="font-semibold text-slate-900 text-sm">Voyanta</span>
        </div>

        {/* Progress on mobile */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#bfa06e] rounded-full"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span className="text-xs text-slate-400">{progress}%</span>
          </div>

          <button
            onClick={reset}
            className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600"
            title="Start over"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main layout */}
      <div className="flex-1 flex max-w-6xl mx-auto w-full gap-6 px-4 sm:px-6 py-6">
        {/* Chat column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Messages */}
          <div className="flex-1 flex flex-col gap-4 mb-4 overflow-y-auto max-h-[calc(100vh-280px)]">
            <AnimatePresence initial={false}>
              {state.messages.map((msg, i) => (
                <div key={msg.id} className="flex flex-col gap-3">
                  <ChatBubble
                    message={msg}
                    isLatest={i === state.messages.length - 1}
                  />
                  {/* Show quick replies after the latest assistant message with a question */}
                  {msg.role === "assistant" &&
                    i === state.messages.length - 1 &&
                    state.currentQuestion?.quickReplies &&
                    !state.isTyping && (
                      <QuickReplies
                        replies={state.currentQuestion.quickReplies}
                        onSelect={handleAnswer}
                        disabled={state.isTyping}
                      />
                    )}
                </div>
              ))}

              {state.isTyping && (
                <TypingIndicator key="typing" />
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="sticky bottom-0 pt-2">
            {state.messages.length === 0 ? (
              /* Initial welcome state - no input yet */
              <div className="text-center py-8 text-slate-400 text-sm">
                Starting your planning session...
              </div>
            ) : state.questionHistory.length === 0 && !state.currentQuestion ? (
              /* Initial trip description input */
              <ChatInput
                onSubmit={submitInitialRequest}
                placeholder="Describe your dream trip... destination, style, dates, budget, who's coming"
                disabled={state.isTyping}
                isInitial
              />
            ) : (
              /* Follow-up answer input */
              <ChatInput
                onSubmit={handleAnswer}
                placeholder={state.currentQuestion?.placeholder ?? "Type your answer..."}
                disabled={state.isTyping || !state.currentQuestion}
              />
            )}
          </div>
        </div>

        {/* Sidebar — Trip Summary (desktop only) */}
        <aside className="hidden lg:block w-72 shrink-0">
          <div className="sticky top-20">
            <TripSummary
              preferences={state.preferences}
              progress={progress}
            />

            {/* Helpful context */}
            {state.currentQuestion && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-white rounded-xl border border-slate-100 shadow-sm"
              >
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  Currently asking
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {state.currentQuestion.message.substring(0, 80)}...
                </p>
              </motion.div>
            )}

            {/* Questions remaining hint */}
            {state.questionHistory.length > 0 && (
              <div className="mt-4 text-center">
                <p className="text-xs text-slate-400">
                  {state.questionHistory.length} questions answered
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

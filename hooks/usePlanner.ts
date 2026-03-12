"use client";

import { useState, useCallback, useRef } from "react";
import type { PlannerState, ChatMessage, TripPreferences } from "@/types";
import {
  parseInitialRequest,
  getNextQuestion,
  applyAnswer,
  getProgressPercent,
} from "@/lib/planner/questionFlow";
import { generateItinerary } from "@/lib/planner/itineraryGenerator";
import { generateId, sleep } from "@/lib/utils";

const INITIAL_STATE: PlannerState = {
  phase: "welcome",
  messages: [],
  preferences: { destinationFlexible: true },
  currentQuestion: null,
  questionHistory: [],
  rawInitialRequest: "",
  isTyping: false,
};

const WELCOME_MESSAGE = `Hello! I'm your personal travel planner.

Tell me about your dream trip — where you'd like to go, what you enjoy, your budget, who's coming along. The more you share, the better I can tailor your perfect itinerary. ✈️

There's no right or wrong way to describe it. Just tell me what you're imagining.`;

export function usePlanner() {
  const [state, setState] = useState<PlannerState>(INITIAL_STATE);
  const itineraryRef = useRef<ReturnType<typeof generateItinerary> | null>(null);

  const addMessage = useCallback((message: Omit<ChatMessage, "id" | "timestamp">) => {
    setState((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        { ...message, id: generateId(), timestamp: new Date() },
      ],
    }));
  }, []);

  const setTyping = useCallback((isTyping: boolean) => {
    setState((prev) => ({ ...prev, isTyping }));
  }, []);

  const startPlanner = useCallback(async () => {
    setState((prev) => ({ ...prev, phase: "collecting" }));
    setTyping(true);
    await sleep(600);
    setTyping(false);
    addMessage({ role: "assistant", content: WELCOME_MESSAGE });
  }, [addMessage, setTyping]);

  const submitInitialRequest = useCallback(async (text: string) => {
    // Add user message
    addMessage({ role: "user", content: text });

    // Extract preferences from initial request
    const extracted = parseInitialRequest(text);

    setState((prev) => ({
      ...prev,
      rawInitialRequest: text,
      preferences: { ...prev.preferences, ...extracted },
    }));

    setTyping(true);
    await sleep(1200);
    setTyping(false);

    // Determine first follow-up question
    const updatedPrefs: TripPreferences = { destinationFlexible: true, ...extracted };
    const answeredFromRequest: string[] = [];

    // Mark fields already answered in the initial request
    if (updatedPrefs.destination) answeredFromRequest.push("destination");
    if (updatedPrefs.dates) answeredFromRequest.push("dates");
    if (updatedPrefs.budget) answeredFromRequest.push("budget");
    if (updatedPrefs.travelers) answeredFromRequest.push("travelers");
    if (updatedPrefs.styles && updatedPrefs.styles.length > 0) answeredFromRequest.push("styles");

    setState((prev) => ({
      ...prev,
      preferences: updatedPrefs,
      questionHistory: answeredFromRequest,
    }));

    const ackMessages: Record<string, string> = {
      japan: "Japan is an incredible choice — a place unlike anywhere else on earth. Let me put together the perfect plan for you.",
      italy: "Italy — you have wonderful taste. From the Colosseum to the Amalfi Coast, it's endlessly beautiful.",
      default: `Wonderful! Let me ask a few quick questions to build your perfect itinerary.`,
    };

    const dest = updatedPrefs.destination?.toLowerCase() ?? "";
    const ackKey = dest.includes("japan") ? "japan" : dest.includes("italy") ? "italy" : "default";
    const ack = ackMessages[ackKey];

    addMessage({ role: "assistant", content: ack });

    await sleep(800);
    setTyping(true);
    await sleep(1000);
    setTyping(false);

    // Get next question
    const question = getNextQuestion(updatedPrefs, answeredFromRequest, answeredFromRequest.length);

    if (!question) {
      // Enough info to generate right away
      await triggerGeneration(updatedPrefs);
    } else {
      addMessage({
        role: "assistant",
        content: question.message,
        questionId: question.id,
      });
      setState((prev) => ({ ...prev, currentQuestion: question }));
    }
  }, [addMessage, setTyping]);

  const answerQuestion = useCallback(async (answer: string, questionId: string) => {
    // Add user response
    addMessage({ role: "user", content: answer });

    setState((prev) => {
      const update = applyAnswer(questionId, answer, prev.preferences);
      const updatedPrefs = { ...prev.preferences, ...update };
      const updatedHistory = [...prev.questionHistory, questionId];
      return {
        ...prev,
        preferences: updatedPrefs,
        questionHistory: updatedHistory,
        currentQuestion: null,
      };
    });

    setTyping(true);
    await sleep(1000);
    setTyping(false);

    setState((prev) => {
      const nextQ = getNextQuestion(prev.preferences, prev.questionHistory, prev.questionHistory.length);

      if (!nextQ) {
        // Ready to generate
        triggerGeneration(prev.preferences);
        return prev;
      }

      addMessage({
        role: "assistant",
        content: nextQ.message,
        questionId: nextQ.id,
      });

      return { ...prev, currentQuestion: nextQ };
    });
  }, [addMessage, setTyping]);

  const triggerGeneration = useCallback(async (prefs: TripPreferences) => {
    addMessage({
      role: "assistant",
      content: "Perfect — I have everything I need. Let me craft your personalized itinerary now...",
    });

    setState((prev) => ({ ...prev, phase: "generating" }));

    setTyping(true);
    await sleep(500);
    setTyping(false);

    try {
      const itinerary = await generateItinerary(prefs);
      // Store in sessionStorage for the results page
      sessionStorage.setItem("voyanta_itinerary", JSON.stringify(itinerary));

      setState((prev) => ({
        ...prev,
        phase: "complete",
        itineraryId: itinerary.id,
        isTyping: false,
      }));
    } catch {
      addMessage({
        role: "assistant",
        content: "Something went wrong while generating your itinerary. Please try again.",
      });
      setState((prev) => ({ ...prev, phase: "collecting", isTyping: false }));
    }
  }, [addMessage, setTyping]);

  const getProgress = useCallback((): number => {
    return getProgressPercent(state.preferences, state.questionHistory);
  }, [state.preferences, state.questionHistory]);

  const reset = useCallback(() => {
    setState(INITIAL_STATE);
  }, []);

  return {
    state,
    startPlanner,
    submitInitialRequest,
    answerQuestion,
    getProgress,
    reset,
  };
}

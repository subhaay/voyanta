"use client";

import { useState, useCallback, useRef } from "react";
import type { PlannerState, ChatMessage, TripPreferences, FollowUpQuestion } from "@/types";
import { generateId, sleep } from "@/lib/utils";

/**
 * Merge LLM-returned preferences into stored preferences.
 * Only updates a top-level field if the LLM returned a non-null value,
 * preventing the model from accidentally erasing confirmed fields
 * (e.g. returning departureCity: null after it was already set).
 */
function mergePrefs(
  stored: TripPreferences,
  incoming: Partial<TripPreferences>
): TripPreferences {
  const filtered = Object.fromEntries(
    Object.entries(incoming).filter(([, v]) => v != null)
  ) as Partial<TripPreferences>;
  return { ...stored, ...filtered };
}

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

// ─── API helpers ───────────────────────────────────────────────────────────────

async function callChatAPI(
  messages: Array<{ role: string; content: string }>,
  preferences: TripPreferences
) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, preferences }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Chat API request failed");
  }
  return res.json();
}

async function callItineraryAPI(
  preferences: TripPreferences,
  messages: Array<{ role: string; content: string }>
) {
  const res = await fetch("/api/itinerary", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ preferences, messages }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Itinerary API request failed");
  }
  return res.json();
}

// ─── Map API question to FollowUpQuestion ──────────────────────────────────────

function buildFollowUpQuestion(
  question: {
    id: string;
    inputType: string;
    quickReplies?: string[] | null;
    placeholder?: string | null;
  } | null,
  replyText: string,
  fallbackToText = false
): FollowUpQuestion | null {
  if (!question) {
    // Safeguard: if LLM forgot to include a question, keep the input open
    if (!fallbackToText) return null;
    return {
      id: "general",
      field: "destination",
      message: replyText,
      inputType: "text",
      placeholder: "Tell me more...",
      required: false,
      skippable: true,
    };
  }
  return {
    id: question.id,
    field: question.id as keyof TripPreferences,
    message: replyText,
    inputType: question.inputType as FollowUpQuestion["inputType"],
    quickReplies: question.quickReplies ?? undefined,
    placeholder: question.placeholder ?? undefined,
    required: false,
    skippable: true,
  };
}

// ─── Error message helper ──────────────────────────────────────────────────────

function makeErrorMessage(content: string): ChatMessage {
  return {
    id: generateId(),
    role: "assistant",
    content,
    timestamp: new Date(),
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function usePlanner() {
  const [state, setState] = useState<PlannerState>(INITIAL_STATE);

  // Always-fresh state ref — lets async callbacks read latest state
  const stateRef = useRef(state);
  stateRef.current = state;

  // ── Start planner (static welcome message — no API call needed) ─────────────
  const startPlanner = useCallback(async () => {
    setState((prev) => ({ ...prev, phase: "collecting" }));
    await sleep(600);
    setState((prev) => ({
      ...prev,
      isTyping: false,
      messages: [
        ...prev.messages,
        {
          id: generateId(),
          role: "assistant",
          content: WELCOME_MESSAGE,
          timestamp: new Date(),
        },
      ],
    }));
  }, []);

  // ── Submit initial request (first user message) ─────────────────────────────
  const submitInitialRequest = useCallback(async (text: string) => {
    const userMsg: ChatMessage = {
      id: generateId(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    // Snapshot state before any async work
    const prevState = stateRef.current;
    const messagesForAPI = [...prevState.messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));
    const prefsForAPI = prevState.preferences;

    // Optimistically update UI: show user message + typing indicator
    setState((prev) => ({
      ...prev,
      rawInitialRequest: text,
      isTyping: true,
      messages: [...prev.messages, userMsg],
    }));

    try {
      const result = await callChatAPI(messagesForAPI, prefsForAPI);
      const { reply, preferences: updatedPrefs, readyToGenerate, question } = result;

      const assistantMsg: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: reply,
        timestamp: new Date(),
        questionId: question?.id,
      };

      const newPrefs: TripPreferences = mergePrefs(prefsForAPI, updatedPrefs);

      const followUpQuestion = buildFollowUpQuestion(question, reply, !readyToGenerate);

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, assistantMsg],
        preferences: newPrefs,
        questionHistory: ["initial"],
        currentQuestion: readyToGenerate ? null : followUpQuestion,
        isTyping: false,
      }));

      if (readyToGenerate) {
        const allMessages = [...messagesForAPI, { role: "assistant", content: reply }];
        await triggerGeneration(newPrefs, allMessages);
      }
    } catch (err) {
      console.error("[usePlanner] submitInitialRequest error:", err);
      setState((prev) => ({
        ...prev,
        isTyping: false,
        messages: [
          ...prev.messages,
          makeErrorMessage(
            err instanceof Error && err.message.includes("API key")
              ? err.message
              : "Sorry, something went wrong. Please try again."
          ),
        ],
      }));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Answer a follow-up question ─────────────────────────────────────────────
  const answerQuestion = useCallback(async (answer: string, questionId: string) => {
    const userMsg: ChatMessage = {
      id: generateId(),
      role: "user",
      content: answer,
      timestamp: new Date(),
    };

    // Snapshot state before any async work
    const prevState = stateRef.current;
    const messagesForAPI = [...prevState.messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));
    const prefsForAPI = prevState.preferences;

    // Update UI optimistically
    setState((prev) => ({
      ...prev,
      isTyping: true,
      currentQuestion: null,
      messages: [...prev.messages, userMsg],
      questionHistory: [...prev.questionHistory, questionId],
    }));

    try {
      const result = await callChatAPI(messagesForAPI, prefsForAPI);
      const { reply, preferences: updatedPrefs, readyToGenerate, question } = result;

      const assistantMsg: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: reply,
        timestamp: new Date(),
        questionId: question?.id,
      };

      const newPrefs: TripPreferences = mergePrefs(prefsForAPI, updatedPrefs);

      const followUpQuestion = buildFollowUpQuestion(question, reply, !readyToGenerate);

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, assistantMsg],
        preferences: newPrefs,
        currentQuestion: readyToGenerate ? null : followUpQuestion,
        isTyping: false,
      }));

      if (readyToGenerate) {
        const allMessages = [...messagesForAPI, { role: "assistant", content: reply }];
        await triggerGeneration(newPrefs, allMessages);
      }
    } catch (err) {
      console.error("[usePlanner] answerQuestion error:", err);
      setState((prev) => ({
        ...prev,
        isTyping: false,
        messages: [
          ...prev.messages,
          makeErrorMessage("Sorry, I had trouble with that. Could you try again?"),
        ],
      }));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Trigger itinerary generation ────────────────────────────────────────────
  const triggerGeneration = useCallback(
    async (
      prefs: TripPreferences,
      conversationMessages: Array<{ role: string; content: string }>
    ) => {
      const generatingMsg: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content:
          "Perfect — I have everything I need. Let me craft your personalized itinerary now... ✨",
        timestamp: new Date(),
      };

      setState((prev) => ({
        ...prev,
        phase: "generating",
        isTyping: false,
        messages: [...prev.messages, generatingMsg],
      }));

      try {
        const { itinerary } = await callItineraryAPI(prefs, conversationMessages);

        // Store itinerary for the results page
        sessionStorage.setItem("voyanta_itinerary", JSON.stringify(itinerary));

        setState((prev) => ({
          ...prev,
          phase: "complete",
          itineraryId: itinerary.id,
          isTyping: false,
        }));
      } catch (err) {
        console.error("[usePlanner] triggerGeneration error:", err);
        setState((prev) => ({
          ...prev,
          phase: "collecting",
          isTyping: false,
          messages: [
            ...prev.messages,
            makeErrorMessage(
              "Something went wrong while generating your itinerary. Please try again."
            ),
          ],
        }));
      }
    },
    []
  );

  // ── Progress calculation ────────────────────────────────────────────────────
  const getProgress = useCallback((): number => {
    const { preferences } = stateRef.current;
    let score = 0;
    if (preferences.destination) score += 15;
    if (preferences.departureCity) score += 20;   // explicit — always required
    if (preferences.dates) score += 20;
    if (preferences.budget) score += 20;
    if (preferences.travelers) score += 15;
    if (preferences.styles && preferences.styles.length > 0) score += 10;
    return Math.min(score, 95);
  }, []);

  // ── Reset ───────────────────────────────────────────────────────────────────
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

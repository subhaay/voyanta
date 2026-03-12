"use client";

import { motion } from "framer-motion";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types";

interface ChatBubbleProps {
  message: ChatMessage;
  isLatest?: boolean;
}

export default function ChatBubble({ message, isLatest }: ChatBubbleProps) {
  const isAssistant = message.role === "assistant";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={cn(
        "flex gap-3 max-w-2xl",
        isAssistant ? "self-start" : "self-end flex-row-reverse"
      )}
    >
      {/* Avatar */}
      {isAssistant && (
        <div className="shrink-0 w-8 h-8 rounded-full bg-[#bfa06e]/15 border border-[#bfa06e]/25 flex items-center justify-center mt-0.5">
          <Globe className="w-4 h-4 text-[#bfa06e]" />
        </div>
      )}

      {/* Bubble */}
      <div
        className={cn(
          "rounded-2xl px-5 py-3.5 max-w-lg shadow-sm",
          isAssistant
            ? "bg-white border border-slate-100 text-slate-700 rounded-tl-sm"
            : "bg-[#bfa06e] text-white rounded-tr-sm"
        )}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">
          {message.content}
        </p>
        <p
          className={cn(
            "text-xs mt-1.5",
            isAssistant ? "text-slate-400" : "text-white/60"
          )}
        >
          {message.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
    </motion.div>
  );
}

export function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      className="flex gap-3 self-start"
    >
      <div className="shrink-0 w-8 h-8 rounded-full bg-[#bfa06e]/15 border border-[#bfa06e]/25 flex items-center justify-center">
        <Globe className="w-4 h-4 text-[#bfa06e]" />
      </div>
      <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm">
        <div className="flex gap-1 items-center h-4">
          <div className="w-2 h-2 rounded-full bg-slate-300 typing-dot" />
          <div className="w-2 h-2 rounded-full bg-slate-300 typing-dot" />
          <div className="w-2 h-2 rounded-full bg-slate-300 typing-dot" />
        </div>
      </div>
    </motion.div>
  );
}

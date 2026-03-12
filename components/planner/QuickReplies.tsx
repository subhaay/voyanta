"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface QuickRepliesProps {
  replies: string[];
  onSelect: (reply: string) => void;
  disabled?: boolean;
}

export default function QuickReplies({ replies, onSelect, disabled }: QuickRepliesProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.15 }}
      className="flex flex-wrap gap-2 self-start pl-11"
    >
      {replies.map((reply, i) => (
        <motion.button
          key={reply}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 + i * 0.04 }}
          onClick={() => !disabled && onSelect(reply)}
          disabled={disabled}
          className={cn(
            "px-4 py-2 rounded-full border text-sm font-medium transition-all duration-200",
            "border-[#dfd3b4] text-[#8d6f48] bg-[#faf8f3]",
            "hover:border-[#bfa06e] hover:bg-[#f5f0e8] hover:text-[#735b3d]",
            "active:scale-[0.97]",
            "disabled:opacity-40 disabled:cursor-not-allowed",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bfa06e]"
          )}
        >
          {reply}
        </motion.button>
      ))}
    </motion.div>
  );
}

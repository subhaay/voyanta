"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, Mic } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSubmit: (text: string) => void;
  placeholder?: string;
  disabled?: boolean;
  isInitial?: boolean;
}

export default function ChatInput({
  onSubmit,
  placeholder = "Type your answer...",
  disabled = false,
  isInitial = false,
}: ChatInputProps) {
  const [value, setValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div
      className={cn(
        "relative rounded-2xl border transition-all duration-200 bg-white",
        isFocused
          ? "border-[#bfa06e]/50 shadow-[0_0_0_3px_rgba(191,160,110,0.12)]"
          : "border-slate-200 shadow-sm",
        disabled && "opacity-60"
      )}
    >
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={placeholder}
        rows={isInitial ? 2 : 1}
        className="w-full resize-none bg-transparent px-5 py-4 pr-14 text-sm text-slate-700 placeholder:text-slate-400 outline-none leading-relaxed"
      />

      {/* Send button */}
      <div className="absolute right-3 bottom-3">
        <motion.button
          onClick={handleSubmit}
          disabled={!value.trim() || disabled}
          whileTap={{ scale: 0.92 }}
          className={cn(
            "w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200",
            value.trim() && !disabled
              ? "bg-[#bfa06e] text-white shadow-sm hover:bg-[#a8885a]"
              : "bg-slate-100 text-slate-300"
          )}
        >
          <Send className="w-4 h-4" />
        </motion.button>
      </div>

      {isInitial && (
        <div className="absolute left-5 bottom-3 hidden sm:flex items-center gap-1 text-xs text-slate-400">
          <span>Press</span>
          <kbd className="px-1.5 py-0.5 rounded border border-slate-200 bg-slate-50 text-xs font-mono">
            Enter
          </kbd>
          <span>to send</span>
        </div>
      )}
    </div>
  );
}

"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";

// Visibility is driven by CSS `dark:` classes, which react to the class on
// <html> that the layout script sets before paint. No flicker on refresh.
export function ThemeToggle({ className = "" }) {
  const { toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark and light mode"
      title="Toggle dark / light mode"
      className={`icon-btn relative overflow-hidden ${className}`}
    >
      <Sun className="h-[18px] w-[18px] text-brand-strong transition-all duration-300 dark:translate-y-7 dark:rotate-90 dark:opacity-0" />
      <Moon className="absolute h-[18px] w-[18px] -translate-y-7 rotate-90 text-gold opacity-0 transition-all duration-300 dark:translate-y-0 dark:rotate-0 dark:opacity-100" />
    </button>
  );
}

import React from "react";
import { useTheme } from "@/context/ThemeContext";

interface ThemeToggleButtonProps {
  className?: string;
}

export const ThemeToggleButton: React.FC<ThemeToggleButtonProps> = ({ className = "" }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      aria-label="Toggle Theme"
      className={`relative flex items-center justify-center transition-all duration-200 h-10 w-10 rounded-xl border border-gray-200 dark:border-white/10 bg-white/80 dark:bg-surface-container-high/60 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 shadow-xs backdrop-blur-md ${className}`}
    >
      {/* Sun icon for Dark mode (switch to light) */}
      <span className="material-symbols-outlined text-[20px] text-amber-400 hidden dark:block">
        light_mode
      </span>
      {/* Moon icon for Light mode (switch to dark) */}
      <span className="material-symbols-outlined text-[20px] text-indigo-600 dark:hidden">
        dark_mode
      </span>
    </button>
  );
};

export default ThemeToggleButton;

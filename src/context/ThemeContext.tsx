"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { COOKIE_KEYS, getCookie, setCookie } from "@/lib/cookies";

export type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
});

export function ThemeProvider({
  children,
  initialTheme = "light",
}: {
  children: React.ReactNode;
  initialTheme?: Theme;
}) {
  const [theme, setThemeState] = useState<Theme>(initialTheme);

  useEffect(() => {
    const saved = getCookie(COOKIE_KEYS.THEME);
    if (saved === "dark" || saved === "light") {
      setThemeState(saved);
      document.documentElement.classList.toggle("dark", saved === "dark");
    }
  }, []);

  const updateTheme = (next: Theme) => {
    setThemeState(next);
    setCookie(COOKIE_KEYS.THEME, next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  const toggleTheme = () => updateTheme(theme === "light" ? "dark" : "light");

  return (
    <ThemeContext.Provider value={{ theme, setTheme: updateTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

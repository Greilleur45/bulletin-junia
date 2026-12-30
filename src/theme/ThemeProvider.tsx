import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { SpecKey } from "../types";

type Theme = "light" | "dark";
export type UiMode = "simple" | "advanced";
const THEME_KEY = "junia_theme";
const MODE_KEY = "junia_mode";

interface ThemeCtx {
  theme: Theme;
  toggle: () => void;
  setSpec: (s: SpecKey) => void;
  mode: UiMode;
  setMode: (m: UiMode) => void;
}
const Ctx = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem(THEME_KEY) as Theme | null;
    return saved === "dark" || saved === "light" ? saved : "light";
  });
  const [mode, setModeState] = useState<UiMode>(() => {
    const saved = localStorage.getItem(MODE_KEY) as UiMode | null;
    return saved === "advanced" ? "advanced" : "simple"; // simple par défaut (didactique)
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);
  useEffect(() => {
    document.documentElement.setAttribute("data-mode", mode);
    localStorage.setItem(MODE_KEY, mode);
  }, [mode]);

  const toggle = useCallback(() => setTheme((t) => (t === "light" ? "dark" : "light")), []);
  const setSpec = useCallback((s: SpecKey) => { document.documentElement.setAttribute("data-spec", s); }, []);
  const setMode = useCallback((m: UiMode) => setModeState(m), []);

  return <Ctx.Provider value={{ theme, toggle, setSpec, mode, setMode }}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTheme hors provider");
  return c;
}

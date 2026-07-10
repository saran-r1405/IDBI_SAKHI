import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LanguageCode } from "./mock-data";

interface UIState {
  language: LanguageCode;
  accessibility: boolean;
  setLanguage: (l: LanguageCode) => void;
  setAccessibility: (a: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      language: "en",
      accessibility: false,
      setLanguage: (language) => set({ language }),
      setAccessibility: (accessibility) => {
        set({ accessibility });
        if (typeof document !== "undefined") {
          document.documentElement.dataset.accessibility = accessibility ? "true" : "false";
        }
      },
    }),
    { name: "idbi-sakhi-ui" },
  ),
);

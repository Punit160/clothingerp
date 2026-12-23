"use client";

import { useEffect } from "react";
import { useUiStore } from "@/stores/ui-store";

export function ThemeSync() {
  const theme = useUiStore((state) => state.theme);
  const sidebarScheme = useUiStore((state) => state.sidebarScheme);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      root.classList.toggle("dark", dark);
      root.dataset.sidebar = sidebarScheme;
      localStorage.setItem("clothin-theme", theme);
      localStorage.setItem("clothin-sidebar", sidebarScheme);
    };
    apply();
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme, sidebarScheme]);

  return null;
}

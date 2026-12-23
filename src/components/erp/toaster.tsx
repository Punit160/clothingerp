"use client";

import { Toaster as Sonner } from "sonner";
import "sonner/dist/styles.css";
import { useUiStore } from "@/stores/ui-store";

export function Toaster() {
  const theme = useUiStore((state) => state.theme);
  return (
    <Sonner
      theme={theme === "dark" ? "dark" : theme === "light" ? "light" : "system"}
      position="bottom-right"
      duration={3200}
      toastOptions={{
        classNames: {
          toast: "rounded-lg border border-border bg-card text-foreground shadow-lift",
          title: "text-erp font-medium",
          error: "text-destructive",
        },
      }}
    />
  );
}

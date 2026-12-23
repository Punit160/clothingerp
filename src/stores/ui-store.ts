import { toast as notify } from "sonner";
import { create } from "zustand";

export function toast(message: string, tone?: "default" | "destructive") {
  if (tone === "destructive") notify.error(message);
  else notify(message);
}

export type ThemeMode = "light" | "dark" | "system";
export type SidebarScheme = "dark" | "light";

function storedTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  const value = localStorage.getItem("clothin-theme");
  return value === "dark" || value === "system" ? value : "light";
}

function storedSidebar(): SidebarScheme {
  if (typeof window === "undefined") return "dark";
  return localStorage.getItem("clothin-sidebar") === "light" ? "light" : "dark";
}

function storedMember() {
  if (typeof window === "undefined") return "EMP-001";
  return localStorage.getItem("clothin-member") || "EMP-001";
}

type UiState = {
  collapsed: boolean;
  toggleCollapsed: () => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  sidebarScheme: SidebarScheme;
  setSidebarScheme: (sidebarScheme: SidebarScheme) => void;
  branchId: string;
  setBranchId: (branchId: string) => void;
  fy: string;
  setFy: (fy: string) => void;
  memberCode: string;
  setMemberCode: (memberCode: string) => void;
  signedIn: boolean;
  setSignedIn: (code: string | null) => void;
  readNotes: string[];
  markNoteRead: (id: string) => void;
  markAllNotesRead: (ids: string[]) => void;
};

export const useUiStore = create<UiState>((set) => ({
  collapsed: false,
  toggleCollapsed: () => set((state) => ({ collapsed: !state.collapsed })),
  commandOpen: false,
  setCommandOpen: (commandOpen) => set({ commandOpen }),
  theme: storedTheme(),
  setTheme: (theme) => set({ theme }),
  sidebarScheme: storedSidebar(),
  setSidebarScheme: (sidebarScheme) => set({ sidebarScheme }),
  branchId: "kalbadevi",
  setBranchId: (branchId) => set({ branchId }),
  fy: "2026-27",
  setFy: (fy) => set({ fy }),
  memberCode: storedMember(),
  setMemberCode: (memberCode) => {
    localStorage.setItem("clothin-member", memberCode);
    set({ memberCode });
  },
  signedIn: false,
  setSignedIn: (code) => {
    if (!code) {
      localStorage.removeItem("clothin-session");
      set({ signedIn: false });
      return;
    }
    localStorage.setItem("clothin-session", code);
    localStorage.setItem("clothin-member", code);
    set({ signedIn: true, memberCode: code });
  },
  readNotes: [],
  markNoteRead: (id) => set((state) => ({ readNotes: state.readNotes.includes(id) ? state.readNotes : [...state.readNotes, id] })),
  markAllNotesRead: (ids) => set({ readNotes: ids }),
}));

type DirtyState = { dirty: boolean; setDirty: (dirty: boolean) => void };

export const useDirtyStore = create<DirtyState>((set) => ({
  dirty: false,
  setDirty: (dirty) => set({ dirty }),
}));

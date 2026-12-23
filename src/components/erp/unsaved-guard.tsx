"use client";

import { useEffect } from "react";
import { useDirtyStore } from "@/stores/ui-store";

export function UnsavedGuard({ dirty }: { dirty: boolean }) {
  const setDirty = useDirtyStore((state) => state.setDirty);
  useEffect(() => {
    setDirty(dirty);
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      setDirty(false);
    };
  }, [dirty, setDirty]);
  return null;
}

export function confirmLeave() {
  const dirty = useDirtyStore.getState().dirty;
  if (!dirty) return true;
  const ok = window.confirm("You have unsaved changes. Leave this page?");
  if (ok) useDirtyStore.getState().setDirty(false);
  return ok;
}

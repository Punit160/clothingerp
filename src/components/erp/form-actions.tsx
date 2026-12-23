"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export function FormActions({
  onSave,
  onSaveNew,
  onCancel,
  saving,
}: {
  onSave: () => void;
  onSaveNew: () => void;
  onCancel: () => void;
  saving?: boolean;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        onSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSave]);

  return (
    <div className="flex items-center gap-3">
      <span className="text-micro text-muted-foreground">Ctrl/⌘ S</span>
      <Button variant="ghost" onClick={onCancel} disabled={saving}>
        Cancel
      </Button>
      <Button variant="outline" onClick={onSaveNew} disabled={saving}>
        Save & New
      </Button>
      <Button onClick={onSave} disabled={saving}>
        Save
      </Button>
    </div>
  );
}

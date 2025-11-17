import { useEffect, useCallback } from "react";

interface KeyboardShortcutsOptions {
  onCorner1?: () => void;
  onCorner2?: () => void;
  onCorner3?: () => void;
  onCorner4?: () => void;
  onUndo?: () => void;
  onSkip?: () => void;
  onHelp?: () => void;
  enabled?: boolean;
}

export function useKeyboardShortcuts({
  onCorner1,
  onCorner2,
  onCorner3,
  onCorner4,
  onUndo,
  onSkip,
  onHelp,
  enabled = true,
}: KeyboardShortcutsOptions) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Don't trigger shortcuts if user is typing in an input/textarea
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      event.target instanceof HTMLSelectElement
    ) {
      return;
    }

    switch (event.key.toLowerCase()) {
      case "1":
        event.preventDefault();
        onCorner1?.();
        break;
      case "2":
        event.preventDefault();
        onCorner2?.();
        break;
      case "3":
        event.preventDefault();
        onCorner3?.();
        break;
      case "4":
        event.preventDefault();
        onCorner4?.();
        break;
      case "u":
        event.preventDefault();
        onUndo?.();
        break;
      case "s":
        event.preventDefault();
        onSkip?.();
        break;
      case "?":
        event.preventDefault();
        onHelp?.();
        break;
    }
  }, [onCorner1, onCorner2, onCorner3, onCorner4, onUndo, onSkip, onHelp]);

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled, handleKeyDown]);
}

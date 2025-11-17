import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Keyboard } from "lucide-react";

interface KeyboardHelpProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cornerLabels?: {
    topLeft: string;
    topRight: string;
    bottomLeft: string;
    bottomRight: string;
  };
}

export function KeyboardHelp({ open, onOpenChange, cornerLabels }: KeyboardHelpProps) {
  const labels = cornerLabels || {
    topLeft: "Important",
    topRight: "Reply",
    bottomLeft: "Unsubscribe",
    bottomRight: "Trash",
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]" data-testid="dialog-keyboard-help">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="w-5 h-5" />
            Keyboard Shortcuts
          </DialogTitle>
          <DialogDescription>
            Use these keyboard shortcuts as an alternative to gestures
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <h4 className="font-semibold text-sm text-foreground/80">Sorting Actions</h4>
            <div className="grid grid-cols-2 gap-2">
              <ShortcutItem shortcut="1" description={labels.topLeft} />
              <ShortcutItem shortcut="2" description={labels.topRight} />
              <ShortcutItem shortcut="3" description={labels.bottomLeft} />
              <ShortcutItem shortcut="4" description={labels.bottomRight} />
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-sm text-foreground/80">Navigation</h4>
            <div className="grid grid-cols-2 gap-2">
              <ShortcutItem shortcut="S" description="Skip email" />
              <ShortcutItem shortcut="U" description="Undo last action" />
              <ShortcutItem shortcut="?" description="Show this help" />
            </div>
          </div>

          <div className="mt-4 p-3 bg-muted/50 rounded-md">
            <p className="text-xs text-muted-foreground">
              💡 Tip: You can use both gestures and keyboard shortcuts interchangeably
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ShortcutItem({ shortcut, description }: { shortcut: string; description: string }) {
  return (
    <div className="flex items-center gap-2">
      <kbd className="px-2 py-1 text-xs font-semibold bg-background border border-border rounded min-w-[28px] text-center">
        {shortcut}
      </kbd>
      <span className="text-sm text-foreground/80">{description}</span>
    </div>
  );
}

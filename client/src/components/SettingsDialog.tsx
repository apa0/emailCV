import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Settings, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { UserPreferences } from "@shared/schema";

interface GmailLabel {
  id: string;
  name: string;
  type: string;
}

export function SettingsDialog() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [topLeft, setTopLeft] = useState("important");
  const [topRight, setTopRight] = useState("reply");
  const [bottomLeft, setBottomLeft] = useState("unsubscribe");
  const [bottomRight, setBottomRight] = useState("trash");

  // Fetch user preferences
  const { data: preferences, isLoading: prefsLoading } = useQuery<UserPreferences>({
    queryKey: ["/api/preferences"],
  });

  // Fetch available Gmail labels
  const { data: labels, isLoading: labelsLoading } = useQuery<GmailLabel[]>({
    queryKey: ["/api/gmail/labels"],
  });

  // Update preferences mutation
  const updateMutation = useMutation({
    mutationFn: async (prefs: {
      cornerTopLeft: string;
      cornerTopRight: string;
      cornerBottomLeft: string;
      cornerBottomRight: string;
    }) => {
      return apiRequest("POST", "/api/preferences", prefs);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/preferences"] });
      toast({
        title: "Settings saved",
        description: "Your corner categories have been updated",
      });
      setOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save settings",
        variant: "destructive",
      });
    },
  });

  // Update local state when preferences load
  useEffect(() => {
    if (preferences) {
      setTopLeft(preferences.cornerTopLeft);
      setTopRight(preferences.cornerTopRight);
      setBottomLeft(preferences.cornerBottomLeft);
      setBottomRight(preferences.cornerBottomRight);
    }
  }, [preferences]);

  const handleSave = () => {
    updateMutation.mutate({
      cornerTopLeft: topLeft,
      cornerTopRight: topRight,
      cornerBottomLeft: bottomLeft,
      cornerBottomRight: bottomRight,
    });
  };

  const labelOptions = labels || [
    { id: "important", name: "Important", type: "system" },
    { id: "reply", name: "Reply", type: "user" },
    { id: "unsubscribe", name: "Unsubscribe", type: "user" },
    { id: "trash", name: "Trash", type: "system" },
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="fixed top-4 right-4 z-50 hidden"
          data-testid="button-settings"
        >
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]" data-testid="dialog-settings">
        <DialogHeader>
          <DialogTitle>Corner Categories</DialogTitle>
          <DialogDescription>
            Customize which Gmail labels are assigned to each corner zone
          </DialogDescription>
        </DialogHeader>

        {prefsLoading || labelsLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="top-left">Top Left Corner</Label>
              <Select value={topLeft} onValueChange={setTopLeft}>
                <SelectTrigger id="top-left" data-testid="select-top-left">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {labelOptions.map((label) => (
                    <SelectItem key={label.id} value={label.id || label.name.toLowerCase()}>
                      {label.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="top-right">Top Right Corner</Label>
              <Select value={topRight} onValueChange={setTopRight}>
                <SelectTrigger id="top-right" data-testid="select-top-right">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {labelOptions.map((label) => (
                    <SelectItem key={label.id} value={label.id || label.name.toLowerCase()}>
                      {label.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bottom-left">Bottom Left Corner</Label>
              <Select value={bottomLeft} onValueChange={setBottomLeft}>
                <SelectTrigger id="bottom-left" data-testid="select-bottom-left">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {labelOptions.map((label) => (
                    <SelectItem key={label.id} value={label.id || label.name.toLowerCase()}>
                      {label.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bottom-right">Bottom Right Corner</Label>
              <Select value={bottomRight} onValueChange={setBottomRight}>
                <SelectTrigger id="bottom-right" data-testid="select-bottom-right">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {labelOptions.map((label) => (
                    <SelectItem key={label.id} value={label.id || label.name.toLowerCase()}>
                      {label.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={updateMutation.isPending}
                data-testid="button-save-settings"
              >
                {updateMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

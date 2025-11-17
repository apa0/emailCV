import { useState, useCallback, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { EmailCard } from "@/components/EmailCard";
import { CornerZone } from "@/components/CornerZone";
import { HandCursor } from "@/components/HandCursor";
import { HandSkeleton } from "@/components/HandSkeleton";
import { GmailConnectButton } from "@/components/GmailConnectButton";
import { WebcamFeed } from "@/components/WebcamFeed";
import { SettingsDialog } from "@/components/SettingsDialog";
import { KeyboardHelp } from "@/components/KeyboardHelp";
import { useHandTracking } from "@/hooks/useHandTracking";
import { useDwellDetection } from "@/hooks/useDwellDetection";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { type GmailMessage, type GmailMessagesResponse, type UserPreferences, type CornerZone as CornerZoneType } from "@shared/schema";
import { Loader2, Zap, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

// Default corner action map
const defaultCornerActionMap: Record<NonNullable<CornerZoneType>, { action: string, label: string }> = {
  "top-left": { action: "reply", label: "Needs reply" },
  "top-right": { action: "important", label: "Important keep" },
  "bottom-left": { action: "readlater", label: "Newsletters & read later" },
  "bottom-right": { action: "trash", label: "Trash" },
};

export default function GestureSorter() {
  const { toast } = useToast();
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [animatingToCorner, setAnimatingToCorner] = useState<CornerZoneType>(null);
  const [lastSortedMessage, setLastSortedMessage] = useState<{ messageId: string, previousLabelIds: string[] } | null>(null);
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
  const [keyboardAction, setKeyboardAction] = useState<string | null>(null);
  const [batchMode, setBatchMode] = useState(false);
  const [processedCount, setProcessedCount] = useState(0);

  const { handPosition, handLandmarks, gesture, activeCorner } = useHandTracking(videoElement);

  // Check Gmail connection status
  const { data: connectionStatus } = useQuery<{ connected: boolean }>({
    queryKey: ["/api/gmail/status"],
    refetchInterval: 5000, // Check every 5 seconds
  });

  const isGmailConnected = connectionStatus?.connected ?? false;

  // Fetch Gmail messages (always fetch - will use demo data if not authenticated)
  const { data: messagesResponse, isLoading: messagesLoading } = useQuery<GmailMessagesResponse>({
    queryKey: ["/api/gmail/messages"],
  });

  const messages = messagesResponse?.messages || (Array.isArray(messagesResponse) ? messagesResponse : []);
  const isDemoMode = messagesResponse?.isDemoMode ?? false;

  // Fetch user preferences for corner categories
  const { data: preferences } = useQuery<UserPreferences>({
    queryKey: ["/api/preferences"],
  });

  // Show demo mode notification
  useEffect(() => {
    if (isDemoMode && messagesResponse?.scopeError) {
      // Small delay to ensure toast renders after page load
      const timer = setTimeout(() => {
        toast({
          title: "Demo Mode",
          description: messagesResponse.scopeError,
          duration: 10000,
        });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isDemoMode, messagesResponse?.scopeError]);

  // Label message mutation
  const labelMutation = useMutation({
    mutationFn: async ({ 
      messageId, 
      action, 
      corner, 
      emailSubject, 
      emailSender, 
      emailSnippet 
    }: { 
      messageId: string; 
      action: string; 
      corner?: string;
      emailSubject?: string;
      emailSender?: string;
      emailSnippet?: string;
    }) => {
      return apiRequest("POST", "/api/gmail/label", { 
        messageId, 
        action, 
        corner,
        emailSubject,
        emailSender,
        emailSnippet
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gmail/messages"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to sort email",
        variant: "destructive",
      });
    },
  });

  // Undo mutation
  const undoMutation = useMutation({
    mutationFn: async ({ messageId, previousLabelIds }: { messageId: string, previousLabelIds?: string[] }) => {
      return apiRequest("POST", "/api/gmail/undo", { messageId, previousLabelIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gmail/messages"] });
      toast({
        title: "Action undone",
        description: "Email has been restored",
      });
      // Go back to previous message
      if (currentMessageIndex > 0) {
        setCurrentMessageIndex(currentMessageIndex - 1);
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to undo action",
        variant: "destructive",
      });
    },
  });

  const currentMessage = messages?.[currentMessageIndex];

  // Map action codes to user-friendly display labels
  const actionToLabel: Record<string, string> = {
    "reply": "Needs reply",
    "important": "Important keep",
    "readlater": "Newsletters & read later",
    "trash": "Trash",
  };

  // Build corner action map from preferences
  // useMemo ensures this doesn't change on every render, preventing dwell timer resets
  const cornerActionMap = useMemo(() => {
    const topLeftAction = preferences?.cornerTopLeft || "reply";
    const topRightAction = preferences?.cornerTopRight || "important";
    const bottomLeftAction = preferences?.cornerBottomLeft || "readlater";
    const bottomRightAction = preferences?.cornerBottomRight || "trash";

    return {
      "top-left": { action: topLeftAction, label: actionToLabel[topLeftAction] || topLeftAction },
      "top-right": { action: topRightAction, label: actionToLabel[topRightAction] || topRightAction },
      "bottom-left": { action: bottomLeftAction, label: actionToLabel[bottomLeftAction] || bottomLeftAction },
      "bottom-right": { action: bottomRightAction, label: actionToLabel[bottomRightAction] || bottomRightAction },
    };
  }, [preferences]);

  const handleDwellComplete = useCallback((corner: NonNullable<CornerZoneType>) => {
    if (!currentMessage || labelMutation.isPending) return;

    const { action } = cornerActionMap[corner];
    
    // Store for undo
    setLastSortedMessage({
      messageId: currentMessage.id,
      previousLabelIds: currentMessage.labelIds,
    });

    // In batch mode, skip animation for faster processing
    if (batchMode) {
      setProcessedCount((prev) => prev + 1);
      
      labelMutation.mutate(
        { 
          messageId: currentMessage.id, 
          action, 
          corner,
          emailSubject: currentMessage.subject,
          emailSender: currentMessage.sender,
          emailSnippet: currentMessage.snippet
        },
        {
          onSuccess: () => {
            // Immediate advance to next message in batch mode
            setCurrentMessageIndex((prev) => prev + 1);
          },
        }
      );
    } else {
      // Normal mode: animate card to corner
      setAnimatingToCorner(corner);

      labelMutation.mutate(
        { 
          messageId: currentMessage.id, 
          action, 
          corner,
          emailSubject: currentMessage.subject,
          emailSender: currentMessage.sender,
          emailSnippet: currentMessage.snippet
        },
        {
          onSuccess: () => {
            // Move to next message after animation completes
            setTimeout(() => {
              setAnimatingToCorner(null);
              setCurrentMessageIndex((prev) => prev + 1);
            }, 700);
          },
          onError: () => {
            // Reset animation on error
            setAnimatingToCorner(null);
          },
        }
      );
    }
  }, [currentMessage, labelMutation, batchMode, cornerActionMap]);

  const dwellProgress = useDwellDetection(activeCorner, handleDwellComplete);

  const handleSkip = useCallback(() => {
    setCurrentMessageIndex((prev) => prev + 1);
  }, []);

  const handleKeyboardSort = useCallback((corner: NonNullable<CornerZoneType>) => {
    if (!currentMessage || labelMutation.isPending) return;
    
    // Visual feedback for keyboard action
    setKeyboardAction(corner);
    setTimeout(() => setKeyboardAction(null), 300);
    
    handleDwellComplete(corner);
  }, [currentMessage, labelMutation.isPending, handleDwellComplete]);

  const handleKeyboardUndo = useCallback(() => {
    if (lastSortedMessage) {
      undoMutation.mutate({
        messageId: lastSortedMessage.messageId,
        previousLabelIds: lastSortedMessage.previousLabelIds,
      });
      setLastSortedMessage(null);
    }
  }, [lastSortedMessage, undoMutation]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onCorner1: () => handleKeyboardSort("top-left"),
    onCorner2: () => handleKeyboardSort("top-right"),
    onCorner3: () => handleKeyboardSort("bottom-left"),
    onCorner4: () => handleKeyboardSort("bottom-right"),
    onUndo: handleKeyboardUndo,
    onSkip: handleSkip,
    onHelp: () => setShowKeyboardHelp(true),
    enabled: isGmailConnected && !!currentMessage,
  });

  const handleConnect = useCallback(() => {
    toast({
      title: "Gmail Connection",
      description: "Please authorize the Gmail integration in the Replit sidebar to continue.",
    });
  }, [toast]);

  // Handle thumbs down gesture for undo
  useEffect(() => {
    if (gesture.type === "thumbs_down" && gesture.confidence > 0.8 && lastSortedMessage) {
      undoMutation.mutate({
        messageId: lastSortedMessage.messageId,
        previousLabelIds: lastSortedMessage.previousLabelIds,
      });
      setLastSortedMessage(null);
    }
  }, [gesture, lastSortedMessage, undoMutation]);

  // Show loading state overlay
  const showLoading = messagesLoading && !messages;
  const showEmptyState = !messagesLoading && (!messages || messages.length === 0);
  const showCompleteState = !messagesLoading && messages && currentMessageIndex >= messages.length;

  return (
    <div className="w-screen h-screen overflow-hidden relative" data-testid="gesture-sorter">
      {/* Demo mode banner */}
      {isDemoMode && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-primary/10 border border-primary/30 rounded-lg px-4 py-2 shadow-lg" data-testid="demo-mode-banner">
          <p className="text-sm text-foreground font-medium">
            Demo Mode: Using mock data (Gmail connector needs additional scopes)
          </p>
        </div>
      )}

      {/* Top navigation buttons */}
      <div className="fixed top-4 left-4 z-50 flex gap-2">
        <Link href="/statistics">
          <Button variant="outline" size="sm" data-testid="button-statistics">
            <BarChart3 className="w-4 h-4 mr-2" />
            Statistics
          </Button>
        </Link>
        {!isGmailConnected && (
          <GmailConnectButton />
        )}
      </div>

      {/* Batch mode toggle and progress */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-3">
        {batchMode && (
          <Badge variant="secondary" className="px-3 py-1.5" data-testid="batch-progress">
            <Zap className="w-3 h-3 mr-1.5" />
            {processedCount} / {messages.length} sorted
          </Badge>
        )}
        <Button
          variant={batchMode ? "default" : "outline"}
          size="sm"
          onClick={() => setBatchMode(!batchMode)}
          data-testid="button-batch-mode"
        >
          <Zap className="w-4 h-4 mr-2" />
          {batchMode ? "Batch Mode ON" : "Batch Mode"}
        </Button>
      </div>

      {/* Corner zones */}
      <CornerZone
        zone="top-left"
        label={cornerActionMap["top-left"].label}
        action={cornerActionMap["top-left"].action}
        isActive={activeCorner === "top-left"}
        dwellProgress={activeCorner === "top-left" ? dwellProgress : 0}
      />
      <CornerZone
        zone="top-right"
        label={cornerActionMap["top-right"].label}
        action={cornerActionMap["top-right"].action}
        isActive={activeCorner === "top-right"}
        dwellProgress={activeCorner === "top-right" ? dwellProgress : 0}
      />
      <CornerZone
        zone="bottom-left"
        label={cornerActionMap["bottom-left"].label}
        action={cornerActionMap["bottom-left"].action}
        isActive={activeCorner === "bottom-left"}
        dwellProgress={activeCorner === "bottom-left" ? dwellProgress : 0}
      />
      <CornerZone
        zone="bottom-right"
        label={cornerActionMap["bottom-right"].label}
        action={cornerActionMap["bottom-right"].action}
        isActive={activeCorner === "bottom-right"}
        dwellProgress={activeCorner === "bottom-right" ? dwellProgress : 0}
      />

      {/* Email card in center */}
      {currentMessage && (
        <div className="absolute inset-0 flex items-end justify-center pb-16 pointer-events-none z-20">
          <div className="pointer-events-auto">
            <EmailCard
              message={currentMessage}
              onSkip={handleSkip}
              animateToCorner={animatingToCorner}
            />
          </div>
        </div>
      )}

      {/* Hand skeleton visualization */}
      <HandSkeleton landmarks={handLandmarks} />

      {/* Hand cursor */}
      <HandCursor position={handPosition} />

      {/* Webcam feed */}
      <WebcamFeed onVideoReady={setVideoElement} />

      {/* Settings dialog */}
      <SettingsDialog />

      {/* Keyboard help dialog */}
      <KeyboardHelp
        open={showKeyboardHelp}
        onOpenChange={setShowKeyboardHelp}
        cornerLabels={{
          topLeft: cornerActionMap["top-left"].label,
          topRight: cornerActionMap["top-right"].label,
          bottomLeft: cornerActionMap["bottom-left"].label,
          bottomRight: cornerActionMap["bottom-right"].label,
        }}
      />

      {/* Keyboard action indicator */}
      {keyboardAction && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg animate-in fade-in slide-in-from-bottom-2" data-testid="keyboard-indicator">
          <span className="text-sm font-medium">Keyboard shortcut used</span>
        </div>
      )}

      {/* Loading overlay */}
      {showLoading && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">Loading your inbox...</p>
          </div>
        </div>
      )}

      {/* Empty state overlay */}
      {showEmptyState && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center">
          <div className="text-center">
            <p className="text-2xl font-semibold text-foreground mb-2">No messages found</p>
            <p className="text-muted-foreground">Your inbox is empty or all messages are sorted!</p>
          </div>
        </div>
      )}

      {/* Complete state overlay */}
      {showCompleteState && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center">
          <div className="text-center">
            <p className="text-2xl font-semibold text-foreground mb-2">All done!</p>
            <p className="text-muted-foreground mb-4">You've sorted all your messages.</p>
            <Button onClick={() => setCurrentMessageIndex(0)} data-testid="button-restart">
              Start Over
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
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

    // Animate card to corner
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
  }, [currentMessage, labelMutation, cornerActionMap]);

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

  // Handle thumbs up gesture to skip to next email
  const gestureDebounceRef = useRef<string | null>(null);
  useEffect(() => {
    if (gesture.type === "thumbs_up" && gesture.confidence > 0.8 && currentMessage) {
      // Debounce to prevent multiple skips from single gesture
      if (gestureDebounceRef.current === "thumbs_up") return;
      
      gestureDebounceRef.current = "thumbs_up";
      handleSkip();
      
      // Reset debounce after delay
      setTimeout(() => {
        gestureDebounceRef.current = null;
      }, 1000);
    }
  }, [gesture, currentMessage, handleSkip]);

  // Show loading state overlay
  const showLoading = messagesLoading && !messages;
  const showEmptyState = !messagesLoading && (!messages || messages.length === 0);
  const showCompleteState = !messagesLoading && messages && currentMessageIndex >= messages.length;

  return (
    <div className="w-screen h-screen overflow-hidden relative" data-testid="gesture-sorter">
      {/* Top navigation buttons */}
      <div style={{ position: 'fixed', top: '24px', left: '24px', zIndex: 50, display: 'flex', gap: '8px' }}>
        <Link href="/statistics">
          <button data-testid="button-statistics">
            Statistics
          </button>
        </Link>
        {!isGmailConnected && (
          <GmailConnectButton />
        )}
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
        <div style={{ position: 'fixed', bottom: '32px', left: '50%', transform: 'translateX(-50%)', zIndex: 50, background: '#000080', color: 'white', padding: '8px 16px', border: '2px outset #DFDFDF' }} data-testid="keyboard-indicator">
          <span style={{ fontSize: '12px', fontWeight: 'bold' }}>Keyboard shortcut used</span>
        </div>
      )}

      {/* Loading overlay */}
      {showLoading && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0, 128, 128, 0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="window" style={{ minWidth: '400px' }}>
            <div className="title-bar">
              <div className="title-bar-text">Loading</div>
            </div>
            <div className="window-body" style={{ padding: '32px', textAlign: 'center' }}>
              <p style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>Loading your inbox...</p>
              <p style={{ fontSize: '12px', color: '#666' }}>Just a moment</p>
            </div>
          </div>
        </div>
      )}

      {/* Empty state overlay */}
      {showEmptyState && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0, 128, 128, 0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="window" style={{ minWidth: '400px' }}>
            <div className="title-bar">
              <div className="title-bar-text">Inbox Empty</div>
            </div>
            <div className="window-body" style={{ padding: '32px', textAlign: 'center' }}>
              <p style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>No messages found</p>
              <p style={{ fontSize: '14px', color: '#666' }}>Your inbox is empty or all messages are sorted!</p>
            </div>
          </div>
        </div>
      )}

      {/* Complete state overlay */}
      {showCompleteState && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0, 128, 128, 0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="window" style={{ minWidth: '400px' }}>
            <div className="title-bar">
              <div className="title-bar-text">All Done!</div>
            </div>
            <div className="window-body" style={{ padding: '32px', textAlign: 'center' }}>
              <p style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>All done!</p>
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px' }}>You've sorted all your messages. Nice work!</p>
              <button 
                onClick={() => setCurrentMessageIndex(0)} 
                data-testid="button-restart"
              >
                Start Over
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

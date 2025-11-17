import { useState, useCallback, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { EmailCard } from "@/components/EmailCard";
import { CornerZone } from "@/components/CornerZone";
import { HandCursor } from "@/components/HandCursor";
import { GmailConnectButton } from "@/components/GmailConnectButton";
import { WebcamFeed } from "@/components/WebcamFeed";
import { useHandTracking } from "@/hooks/useHandTracking";
import { useDwellDetection } from "@/hooks/useDwellDetection";
import { type GmailMessage, type GmailMessagesResponse, type CornerZone as CornerZoneType } from "@shared/schema";
import { Loader2 } from "lucide-react";

const cornerActionMap: Record<NonNullable<CornerZoneType>, { action: "important" | "reply" | "unsubscribe" | "trash", label: string }> = {
  "top-left": { action: "important", label: "Important" },
  "top-right": { action: "reply", label: "Reply" },
  "bottom-left": { action: "unsubscribe", label: "Unsubscribe" },
  "bottom-right": { action: "trash", label: "Trash" },
};

export default function GestureSorter() {
  const { toast } = useToast();
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [animatingToCorner, setAnimatingToCorner] = useState<CornerZoneType>(null);
  const [lastSortedMessage, setLastSortedMessage] = useState<{ messageId: string, previousLabelIds: string[] } | null>(null);

  const { handPosition, gesture, activeCorner } = useHandTracking(videoElement);

  // Check Gmail connection status
  const { data: connectionStatus } = useQuery<{ connected: boolean }>({
    queryKey: ["/api/gmail/status"],
    refetchInterval: 5000, // Check every 5 seconds
  });

  const isGmailConnected = connectionStatus?.connected ?? false;

  // Fetch Gmail messages
  const { data: messagesResponse, isLoading: messagesLoading } = useQuery<GmailMessagesResponse>({
    queryKey: ["/api/gmail/messages"],
    enabled: isGmailConnected,
  });

  const messages = messagesResponse?.messages || (Array.isArray(messagesResponse) ? messagesResponse : []);
  const isDemoMode = messagesResponse?.isDemoMode ?? false;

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
    mutationFn: async ({ messageId, action }: { messageId: string, action: "important" | "reply" | "unsubscribe" | "trash" }) => {
      return apiRequest("POST", "/api/gmail/label", { messageId, action });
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

    // Trigger API call immediately
    labelMutation.mutate(
      { messageId: currentMessage.id, action },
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
  }, [currentMessage, labelMutation]);

  const dwellProgress = useDwellDetection(activeCorner, handleDwellComplete);

  const handleSkip = useCallback(() => {
    setCurrentMessageIndex((prev) => prev + 1);
  }, []);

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

  // Loading state
  if (!isGmailConnected) {
    return (
      <div className="w-screen h-screen bg-background flex items-center justify-center">
        <GmailConnectButton onConnect={handleConnect} isConnecting={false} />
        <div className="text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            GestureMail
          </h1>
          <p className="text-lg text-muted-foreground max-w-md">
            Sort your Gmail inbox using intuitive hand gestures.
            <br />
            Connect your Gmail account to get started.
          </p>
        </div>
      </div>
    );
  }

  if (messagesLoading) {
    return (
      <div className="w-screen h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-lg text-muted-foreground">Loading your inbox...</p>
        </div>
      </div>
    );
  }

  if (!messages || messages.length === 0) {
    return (
      <div className="w-screen h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl font-semibold text-foreground mb-2">No messages found</p>
          <p className="text-muted-foreground">Your inbox is empty or all messages are sorted!</p>
        </div>
      </div>
    );
  }

  if (currentMessageIndex >= messages.length) {
    return (
      <div className="w-screen h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl font-semibold text-foreground mb-2">All done!</p>
          <p className="text-muted-foreground">You've sorted all your messages.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-background overflow-hidden relative" data-testid="gesture-sorter">
      {/* Demo mode banner */}
      {isDemoMode && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-primary/10 border border-primary/30 rounded-lg px-4 py-2 shadow-lg" data-testid="demo-mode-banner">
          <p className="text-sm text-foreground font-medium">
            Demo Mode: Using mock data (Gmail connector needs additional scopes)
          </p>
        </div>
      )}

      {/* Corner zones */}
      <CornerZone
        zone="top-left"
        label="Important"
        action="important"
        isActive={activeCorner === "top-left"}
        dwellProgress={activeCorner === "top-left" ? dwellProgress : 0}
      />
      <CornerZone
        zone="top-right"
        label="Reply"
        action="reply"
        isActive={activeCorner === "top-right"}
        dwellProgress={activeCorner === "top-right" ? dwellProgress : 0}
      />
      <CornerZone
        zone="bottom-left"
        label="Unsubscribe"
        action="unsubscribe"
        isActive={activeCorner === "bottom-left"}
        dwellProgress={activeCorner === "bottom-left" ? dwellProgress : 0}
      />
      <CornerZone
        zone="bottom-right"
        label="Trash"
        action="trash"
        isActive={activeCorner === "bottom-right"}
        dwellProgress={activeCorner === "bottom-right" ? dwellProgress : 0}
      />

      {/* Email card in center */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="pointer-events-auto">
          <EmailCard
            message={currentMessage}
            onSkip={handleSkip}
            animateToCorner={animatingToCorner}
          />
        </div>
      </div>

      {/* Hand cursor */}
      <HandCursor position={handPosition} />

      {/* Webcam feed */}
      <WebcamFeed onVideoReady={setVideoElement} />
    </div>
  );
}

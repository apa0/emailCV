import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChevronRight, ChevronDown, ChevronUp } from "lucide-react";
import { type GmailMessage } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";

interface EmailCardProps {
  message: GmailMessage;
  onSkip: () => void;
  animateToCorner?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | null;
}

export function EmailCard({ message, onSkip, animateToCorner }: EmailCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getInitials = (name: string) => {
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = diff / (1000 * 60 * 60);
    
    if (hours < 24) {
      return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    } else if (hours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const getCornerPosition = () => {
    switch (animateToCorner) {
      case "top-left":
        return { x: "-45vw", y: "-45vh", scale: 0.3, opacity: 0 };
      case "top-right":
        return { x: "45vw", y: "-45vh", scale: 0.3, opacity: 0 };
      case "bottom-left":
        return { x: "-45vw", y: "45vh", scale: 0.3, opacity: 0 };
      case "bottom-right":
        return { x: "45vw", y: "45vh", scale: 0.3, opacity: 0 };
      default:
        return { x: 0, y: 0, scale: 1, opacity: 1 };
    }
  };

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={animateToCorner ? getCornerPosition() : { scale: 1, opacity: 1, x: 0, y: 0 }}
      transition={{ duration: animateToCorner ? 0.6 : 0.3, ease: "easeOut" }}
      className="w-full max-w-[600px]"
      data-testid="email-card"
    >
      <Card className="p-8 shadow-2xl border-card-border">
        <div className="flex items-start gap-4 mb-6">
          <Avatar className="w-12 h-12">
            <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
              {getInitials(message.sender)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-base text-foreground mb-1" data-testid="email-sender">
              {message.sender}
            </div>
            <div className="text-xs text-muted-foreground" data-testid="email-timestamp">
              {formatDate(message.timestamp)}
            </div>
          </div>
        </div>
        
        <h2 className="text-xl font-semibold text-foreground mb-4 line-clamp-2" data-testid="email-subject">
          {message.subject}
        </h2>
        
        {!isExpanded ? (
          <p className="text-sm text-foreground/80 line-clamp-4 leading-relaxed" data-testid="email-snippet">
            {message.snippet}
          </p>
        ) : (
          <ScrollArea className="h-[300px] pr-4">
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap"
                data-testid="email-full-content"
              >
                {message.snippet}
                {"\n\n"}
                {/* In real implementation, this would show the full email body */}
                <span className="text-muted-foreground italic">
                  (Full email content would appear here when Gmail API has proper scopes)
                </span>
              </motion.div>
            </AnimatePresence>
          </ScrollArea>
        )}

        <div className="flex items-center justify-center gap-2 mt-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            data-testid="button-expand"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-4 h-4 mr-1" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4 mr-1" />
                Show more
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={onSkip}
            data-testid="button-skip"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

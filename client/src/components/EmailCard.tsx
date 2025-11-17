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
        return { x: "-45vw", y: "-45vh", scale: 0.25, opacity: 0, rotate: -5 };
      case "top-right":
        return { x: "45vw", y: "-45vh", scale: 0.25, opacity: 0, rotate: 5 };
      case "bottom-left":
        return { x: "-45vw", y: "45vh", scale: 0.25, opacity: 0, rotate: -5 };
      case "bottom-right":
        return { x: "45vw", y: "45vh", scale: 0.25, opacity: 0, rotate: 5 };
      default:
        return { x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 };
    }
  };

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0, y: 20 }}
      animate={animateToCorner ? getCornerPosition() : { scale: 1, opacity: 1, x: 0, y: 0, rotate: 0 }}
      transition={{ 
        duration: animateToCorner ? 0.65 : 0.4, 
        ease: animateToCorner ? "easeInOut" : "easeOut" 
      }}
      className="w-full max-w-[560px]"
      data-testid="email-card"
    >
      <Card className="p-8 shadow-2xl border-[3px] border-card-border rounded-3xl bg-card/95 backdrop-blur-sm">
        <div className="flex items-start gap-5 mb-6">
          {/* Retro circular avatar - larger */}
          <Avatar className="w-16 h-16 border-3 border-primary/20">
            <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-lg">
              {getInitials(message.sender)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-lg text-foreground mb-1" data-testid="email-sender">
              {message.sender}
            </div>
            <div className="text-sm text-muted-foreground font-medium" data-testid="email-timestamp">
              {formatDate(message.timestamp)}
            </div>
          </div>
        </div>
        
        {/* Condensed light serif subject line */}
        <h2 className="text-2xl font-condensed-light text-foreground mb-5 line-clamp-2 leading-snug" data-testid="email-subject">
          {message.subject}
        </h2>
        
        {!isExpanded ? (
          <p className="text-base text-foreground/85 line-clamp-4 leading-relaxed" data-testid="email-snippet">
            {message.snippet}
          </p>
        ) : (
          <ScrollArea className="h-[320px] pr-4">
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="text-base text-foreground/85 leading-relaxed whitespace-pre-wrap"
                data-testid="email-full-content"
              >
                {message.snippet}
                {"\n\n"}
                <span className="text-muted-foreground italic font-serif">
                  (Full email content would appear here when Gmail API has proper scopes)
                </span>
              </motion.div>
            </AnimatePresence>
          </ScrollArea>
        )}

        {/* Retro pill-shaped buttons */}
        <div className="flex items-center justify-center gap-3 mt-7">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="rounded-full px-6 btn-tactile"
            data-testid="button-expand"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-4 h-4 mr-2" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4 mr-2" />
                Show more
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={onSkip}
            className="rounded-full h-10 w-10 btn-tactile"
            data-testid="button-skip"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

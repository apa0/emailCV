import { type GmailMessage } from "@shared/schema";
import { motion } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";

interface HandPosition {
  x: number;
  y: number;
  confidence: number;
}

interface EmailCardProps {
  message: GmailMessage;
  onSkip: () => void;
  animateToCorner?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | null;
  handPosition?: HandPosition | null;
}

export function EmailCard({ message, onSkip, animateToCorner, handPosition }: EmailCardProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const prevHandYRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastUpdateTimeRef = useRef<number>(0);
  const [, setLocation] = useLocation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Handle gesture-based scrolling with throttling and damping
  useEffect(() => {
    // Cancel any pending animation frame
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    // Clear previous position if hand is not detected or confidence is low
    if (!handPosition || handPosition.confidence < 0.6 || !contentRef.current) {
      prevHandYRef.current = null;
      return;
    }

    const content = contentRef.current;
    const rect = content.getBoundingClientRect();
    
    // Convert normalized coordinates to screen coordinates
    const handX = handPosition.x * window.innerWidth;
    const handY = handPosition.y * window.innerHeight;
    
    // Check if hand is over the email content area
    const isOverContent = 
      handX >= rect.left && 
      handX <= rect.right && 
      handY >= rect.top && 
      handY <= rect.bottom;

    if (!isOverContent) {
      prevHandYRef.current = null;
      return;
    }

    // Throttle scroll updates to avoid layout thrash
    rafRef.current = requestAnimationFrame(() => {
      const now = performance.now();
      const timeDelta = now - lastUpdateTimeRef.current;
      
      // Throttle to ~60fps
      if (timeDelta < 16) {
        return;
      }
      
      lastUpdateTimeRef.current = now;

      if (prevHandYRef.current !== null && contentRef.current) {
        // Calculate scroll delta (inverted for natural scrolling)
        const normalizedDelta = handPosition.y - prevHandYRef.current;
        const pixelDelta = normalizedDelta * window.innerHeight;
        
        // Clamp scroll speed to prevent jumps (max 50px per frame)
        const clampedDelta = Math.max(-50, Math.min(50, pixelDelta));
        
        // Apply damping for smoother scrolling (multiply by 1.5 for responsive feel)
        contentRef.current.scrollTop -= clampedDelta * 1.5;
      }
      
      prevHandYRef.current = handPosition.y;
    });

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [handPosition]);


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

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await fetch('/api/oauth/google/logout', { method: 'POST' });
      // Redirect to home page
      setLocation('/');
    } catch (error) {
      console.error('Error logging out:', error);
      setIsLoggingOut(false);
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
      className="w-full max-w-[640px]"
      data-testid="email-card"
    >
      {/* Windows 98 Browser Window */}
      <div className="window" style={{ width: '100%' }}>
        {/* Title Bar */}
        <div className="title-bar">
          <div className="title-bar-text">Swipe Mail</div>
          <div className="title-bar-controls">
            <button aria-label="Minimize"></button>
            <button aria-label="Maximize"></button>
            <button aria-label="Close"></button>
          </div>
        </div>

        {/* Address Bar */}
        <div className="window-body" style={{ margin: 0, padding: 0 }}>
          <div style={{ padding: '4px', borderBottom: '1px solid #808080', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '12px' }}>Address:</span>
            <input 
              type="text" 
              value={`mailto:${message.sender}`} 
              readOnly 
              style={{ flex: 1 }}
            />
          </div>

          {/* Email Content Area */}
          <div ref={contentRef} style={{ padding: '16px', minHeight: '150px', maxHeight: '200px', overflow: 'auto', background: 'white' }}>
            {/* Email Header */}
            <div style={{ borderBottom: '2px solid #000080', paddingBottom: '12px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <div style={{ 
                  width: '48px', 
                  height: '48px', 
                  background: '#000080', 
                  color: 'white', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '18px'
                }}>
                  {getInitials(message.sender)}
                </div>
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '14px' }} data-testid="email-sender">
                    From: {message.sender}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }} data-testid="email-timestamp">
                    Date: {formatDate(message.timestamp)}
                  </div>
                </div>
              </div>
              
              <h2 style={{ 
                fontSize: '16px', 
                fontWeight: 'bold', 
                margin: '8px 0 0 0',
                color: '#000080'
              }} data-testid="email-subject">
                Subject: {message.subject}
              </h2>
            </div>

            {/* Email Body */}
            <p style={{ 
              fontSize: '14px', 
              lineHeight: '1.6', 
              margin: 0,
              whiteSpace: 'pre-wrap'
            }} data-testid="email-body">
              {message.body || message.snippet}
            </p>
          </div>

          {/* Status Bar / Action Buttons */}
          <div style={{ 
            padding: '8px', 
            borderTop: '1px solid #808080',
            display: 'flex',
            gap: '8px',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <Link href="/statistics">
              <button data-testid="button-statistics">Inbox</button>
            </Link>
            <button 
              onClick={handleLogout}
              disabled={isLoggingOut}
              data-testid="button-logout"
            >
              {isLoggingOut ? "Logging out..." : "Log Out"}
            </button>
            <button 
              onClick={onSkip}
              data-testid="button-skip"
            >
              Next Email ►
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

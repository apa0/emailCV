import { motion } from "framer-motion";
import { type HandPosition } from "@shared/schema";
import cursorImage from "@assets/computer-mouse-pointer-pixel-clip-art-mouse-cursor-png_1763364827326.jpg";

interface HandCursorProps {
  position: HandPosition | null;
}

export function HandCursor({ position }: HandCursorProps) {
  if (!position || position.confidence < 0.5) return null;

  return (
    <motion.div
      className="fixed pointer-events-none z-50"
      style={{
        left: `${position.x * 100}%`,
        top: `${position.y * 100}%`,
        transform: 'translate(0, 0)',
      }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      data-testid="hand-cursor"
    >
      <img 
        src={cursorImage}
        alt="Hand cursor"
        style={{
          width: '32px',
          height: '32px',
          imageRendering: 'pixelated'
        }}
      />
    </motion.div>
  );
}

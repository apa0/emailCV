import { motion } from "framer-motion";
import { type HandPosition } from "@shared/schema";

interface HandCursorProps {
  position: HandPosition | null;
}

export function HandCursor({ position }: HandCursorProps) {
  if (!position || position.confidence < 0.5) return null;

  return (
    <motion.div
      className="fixed w-6 h-6 rounded-full bg-primary/80 shadow-lg pointer-events-none z-50"
      style={{
        left: `${position.x * 100}%`,
        top: `${position.y * 100}%`,
        transform: 'translate(-50%, -50%)',
        boxShadow: '0 0 20px rgba(59, 130, 246, 0.6)',
      }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      data-testid="hand-cursor"
    >
      <div className="absolute inset-0 rounded-full bg-primary/40 animate-ping" />
    </motion.div>
  );
}

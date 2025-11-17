import { motion } from "framer-motion";
import { Star, Reply, Trash2, Mail, LucideIcon } from "lucide-react";
import { type CornerZone as CornerZoneType } from "@shared/schema";

interface CornerZoneProps {
  zone: CornerZoneType;
  label: string;
  action: string;
  isActive: boolean;
  dwellProgress: number; // 0-100
}

const iconMap: Record<string, LucideIcon> = {
  important: Star,
  reply: Reply,
  readlater: Mail,
  unsubscribe: Mail,
  trash: Trash2,
};

function getIcon(action: string): LucideIcon {
  return iconMap[action.toLowerCase()] || Star;
}

const zonePositionMap: Record<NonNullable<CornerZoneType>, string> = {
  "top-left": "top-8 left-8",
  "top-right": "top-8 right-8",
  "bottom-left": "bottom-8 left-8",
  "bottom-right": "bottom-8 right-8",
};

// Retro warm color palette for each corner
const cornerColors: Record<NonNullable<CornerZoneType>, {
  bg: string;
  bgActive: string;
  bgComplete: string;
  border: string;
  borderActive: string;
  text: string;
  textActive: string;
  glow: string;
}> = {
  "top-left": {
    bg: "bg-purple-100/40",
    bgActive: "bg-purple-200/60",
    bgComplete: "bg-purple-400",
    border: "border-purple-300/50",
    borderActive: "border-purple-400",
    text: "text-purple-600",
    textActive: "text-purple-700",
    glow: "rgba(184, 168, 216, 0.6)", // Soft lavender
  },
  "top-right": {
    bg: "bg-yellow-100/40",
    bgActive: "bg-yellow-200/60",
    bgComplete: "bg-yellow-400",
    border: "border-yellow-300/50",
    borderActive: "border-yellow-400",
    text: "text-yellow-700",
    textActive: "text-yellow-800",
    glow: "rgba(232, 196, 104, 0.6)", // Warm gold
  },
  "bottom-left": {
    bg: "bg-blue-100/40",
    bgActive: "bg-blue-200/60",
    bgComplete: "bg-blue-400",
    border: "border-blue-300/50",
    borderActive: "border-blue-400",
    text: "text-blue-600",
    textActive: "text-blue-700",
    glow: "rgba(140, 184, 216, 0.6)", // Calm sky blue
  },
  "bottom-right": {
    bg: "bg-orange-100/40",
    bgActive: "bg-orange-200/60",
    bgComplete: "bg-orange-400",
    border: "border-orange-300/50",
    borderActive: "border-orange-400",
    text: "text-orange-600",
    textActive: "text-orange-700",
    glow: "rgba(232, 152, 120, 0.6)", // Muted coral
  },
};

export function CornerZone({ zone, label, action, isActive, dwellProgress }: CornerZoneProps) {
  if (!zone) return null;
  
  const Icon = getIcon(action);
  const positionClass = zonePositionMap[zone];
  const colors = cornerColors[zone];
  const isCompleted = dwellProgress >= 100;

  return (
    <motion.div
      className={`fixed ${positionClass} flex flex-col items-center gap-3 z-10`}
      animate={{
        scale: isActive ? 1.08 : isCompleted ? 1.15 : 1,
        opacity: isActive ? 0.95 : isCompleted ? 1 : 0.6,
      }}
      transition={{ duration: isCompleted ? 0.15 : 0.2, ease: "easeOut" }}
      data-testid={`zone-${action}`}
    >
      <div className="relative">
        {/* Retro progress ring with warm colors */}
        {isActive && dwellProgress > 0 && (
          <svg className="absolute -inset-3 w-[108px] h-[108px]" style={{ transform: 'rotate(-90deg)' }}>
            <circle
              cx="54"
              cy="54"
              r="50"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              className={colors.text}
              opacity="0.25"
            />
            <motion.circle
              cx="54"
              cy="54"
              r="50"
              stroke="currentColor"
              strokeWidth="5"
              fill="none"
              className={colors.textActive}
              initial={{ strokeDashoffset: 314 }}
              animate={{ strokeDashoffset: 314 - (314 * dwellProgress) / 100 }}
              style={{
                strokeDasharray: 314,
                strokeLinecap: "round",
              }}
              transition={{ duration: 0.1 }}
            />
          </svg>
        )}
        
        {/* Icon container - Retro soft rounded */}
        <motion.div
          className={`w-24 h-24 rounded-3xl flex items-center justify-center border-3 ${
            isCompleted
              ? `${colors.bgComplete} ${colors.borderActive} shadow-2xl`
              : isActive 
              ? `${colors.bgActive} ${colors.borderActive} shadow-xl` 
              : `${colors.bg} ${colors.border} backdrop-blur-sm`
          }`}
          animate={{
            boxShadow: isCompleted
              ? `0 8px 32px ${colors.glow}, 0 0 48px ${colors.glow}`
              : isActive 
              ? `0 4px 24px ${colors.glow}` 
              : '0 2px 8px rgba(43, 24, 16, 0.08)',
            scale: isCompleted ? [1, 1.1, 1] : 1,
          }}
          transition={{
            scale: isCompleted ? { duration: 0.3, times: [0, 0.5, 1], ease: "easeInOut" } : undefined,
            boxShadow: { duration: 0.2 },
          }}
          data-testid={`zone-icon-${action}`}
        >
          <Icon 
            className={`w-10 h-10 ${
              isCompleted 
                ? 'text-white' 
                : isActive 
                ? colors.textActive 
                : colors.text + ' opacity-70'
            }`} 
            strokeWidth={2.5}
          />
        </motion.div>
      </div>
      
      {/* Light serif label */}
      <div className={`text-sm font-serif font-light tracking-wide ${
        isActive ? colors.textActive : colors.text + ' opacity-80'
      }`} data-testid={`zone-label-${action}`}>
        {label}
      </div>
    </motion.div>
  );
}

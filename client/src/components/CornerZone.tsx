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
  unsubscribe: Mail,
  trash: Trash2,
  // Default icon for unknown actions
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

export function CornerZone({ zone, label, action, isActive, dwellProgress }: CornerZoneProps) {
  if (!zone) return null;
  
  const Icon = getIcon(action);
  const positionClass = zonePositionMap[zone];
  const isCompleted = dwellProgress >= 100;

  return (
    <motion.div
      className={`fixed ${positionClass} flex flex-col items-center gap-2 z-10`}
      animate={{
        scale: isActive ? 1.1 : isCompleted ? 1.2 : 1,
        opacity: isActive ? 0.9 : isCompleted ? 1 : 0.5,
      }}
      transition={{ duration: isCompleted ? 0.15 : 0.2 }}
      data-testid={`zone-${action}`}
    >
      <div className="relative">
        {/* Progress ring */}
        {isActive && dwellProgress > 0 && (
          <svg className="absolute -inset-2 w-[96px] h-[96px]" style={{ transform: 'rotate(-90deg)' }}>
            <circle
              cx="48"
              cy="48"
              r="44"
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
              className="text-primary/30"
            />
            <motion.circle
              cx="48"
              cy="48"
              r="44"
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
              className="text-primary"
              initial={{ strokeDashoffset: 276 }}
              animate={{ strokeDashoffset: 276 - (276 * dwellProgress) / 100 }}
              style={{
                strokeDasharray: 276,
              }}
              transition={{ duration: 0.1 }}
            />
          </svg>
        )}
        
        {/* Icon container */}
        <motion.div
          className={`w-20 h-20 rounded-2xl flex items-center justify-center border-2 ${
            isCompleted
              ? 'bg-primary border-primary shadow-xl'
              : isActive 
              ? 'bg-primary/20 border-primary shadow-lg' 
              : 'bg-card/50 border-border backdrop-blur-sm'
          }`}
          animate={{
            boxShadow: isCompleted
              ? '0 0 40px rgba(59, 130, 246, 0.8)'
              : isActive 
              ? '0 0 30px rgba(59, 130, 246, 0.5)' 
              : '0 0 0px rgba(0, 0, 0, 0)',
            scale: isCompleted ? [1, 1.1, 1] : 1,
          }}
          transition={{
            scale: isCompleted ? { duration: 0.3, times: [0, 0.5, 1] } : undefined,
          }}
          data-testid={`zone-icon-${action}`}
        >
          <Icon className={`w-8 h-8 ${isCompleted ? 'text-primary-foreground' : isActive ? 'text-primary' : 'text-foreground/60'}`} />
        </motion.div>
      </div>
      
      <div className={`text-xs font-semibold uppercase tracking-wide ${
        isActive ? 'text-primary' : 'text-foreground/60'
      }`} data-testid={`zone-label-${action}`}>
        {label}
      </div>
    </motion.div>
  );
}

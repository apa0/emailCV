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

export function CornerZone({ zone, label, action, isActive, dwellProgress }: CornerZoneProps) {
  if (!zone) return null;
  
  const Icon = getIcon(action);
  const positionClass = zonePositionMap[zone];
  const isCompleted = dwellProgress >= 100;

  return (
    <motion.div
      className={`fixed ${positionClass} z-10 cursor-pointer`}
      animate={{
        scale: isActive ? 1.05 : isCompleted ? 1.1 : 1,
      }}
      transition={{ duration: isCompleted ? 0.1 : 0.15 }}
      data-testid={`zone-${action}`}
      style={{
        width: '80px',
        padding: '4px',
      }}
    >
      {/* Windows 98 Desktop Icon with selection rectangle */}
      <div style={{
        width: '100%',
        padding: '4px',
        background: isActive ? '#000080' : 'transparent',
        border: isActive ? '1px dotted white' : '1px solid transparent',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px'
      }}
      data-testid={`zone-container-${action}`}
      >
        {/* Icon */}
        <div 
          style={{
            width: '48px',
            height: '48px',
            background: '#C0C0C0',
            border: '2px outset #DFDFDF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '2px 2px 4px rgba(0,0,0,0.3)'
          }}
          data-testid={`zone-icon-${action}`}
        >
          <Icon 
            className="w-8 h-8"
            style={{ color: isCompleted ? '#000080' : '#000000' }}
            strokeWidth={2}
          />
        </div>
        
        {/* Icon Label - black text unless selected */}
        <div 
          style={{
            fontSize: '11px',
            color: isActive ? 'white' : 'black',
            textAlign: 'center',
            fontFamily: 'MS Sans Serif, Arial, sans-serif',
            textShadow: isActive ? '1px 1px 2px rgba(0,0,0,0.8)' : 'none',
            maxWidth: '72px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'normal',
            lineHeight: '1.2',
            padding: '2px'
          }} 
          data-testid={`zone-label-${action}`}
        >
          {label}
        </div>
      </div>

      {/* Progress indicator - Windows 98 style */}
      {isActive && dwellProgress > 0 && (
        <div 
          style={{
            marginTop: '4px',
            width: '100%',
            height: '4px',
            background: '#DFDFDF',
            border: '1px inset #808080'
          }}
          data-testid={`zone-progress-${action}`}
        >
          <motion.div
            style={{
              height: '100%',
              background: '#000080',
              width: `${dwellProgress}%`
            }}
            initial={{ width: '0%' }}
            animate={{ width: `${dwellProgress}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>
      )}
    </motion.div>
  );
}

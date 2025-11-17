import { motion } from "framer-motion";
import { Star, Reply, Trash2, Mail, LucideIcon } from "lucide-react";
import { type CornerZone as CornerZoneType } from "@shared/schema";
import notepadIcon from "@assets/write_yellow-1_1763363855401.png";
import pushpinIcon from "@assets/message_empty_tack-0_1763364036970.png";
import envelopeIcon from "@assets/message_envelope_open-0_1763364112819.png";
import recycleBinIcon from "@assets/recycle_bin_full_cool-3_1763364217491.png";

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
        width: '160px',
        padding: '8px',
      }}
    >
      {/* Windows 98 Desktop Icon with selection rectangle */}
      <div style={{
        width: '100%',
        padding: '8px',
        background: isActive ? '#000080' : 'transparent',
        border: isActive ? '2px dotted white' : '2px solid transparent',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px'
      }}
      data-testid={`zone-container-${action}`}
      >
        {/* Icon */}
        <div 
          style={{
            width: '96px',
            height: '96px',
            background: '#C0C0C0',
            border: '4px outset #DFDFDF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '4px 4px 8px rgba(0,0,0,0.3)'
          }}
          data-testid={`zone-icon-${action}`}
        >
          {action.toLowerCase() === 'reply' ? (
            <img 
              src={notepadIcon}
              alt="Notepad"
              style={{ 
                width: '64px',
                height: '64px',
                imageRendering: 'pixelated'
              }}
            />
          ) : action.toLowerCase() === 'important' ? (
            <img 
              src={pushpinIcon}
              alt="Pushpin"
              style={{ 
                width: '64px',
                height: '64px',
                imageRendering: 'pixelated'
              }}
            />
          ) : action.toLowerCase() === 'readlater' || action.toLowerCase() === 'unsubscribe' ? (
            <img 
              src={envelopeIcon}
              alt="Envelope"
              style={{ 
                width: '64px',
                height: '64px',
                imageRendering: 'pixelated'
              }}
            />
          ) : action.toLowerCase() === 'trash' ? (
            <img 
              src={recycleBinIcon}
              alt="Recycle Bin"
              style={{ 
                width: '64px',
                height: '64px',
                imageRendering: 'pixelated'
              }}
            />
          ) : (
            <Icon 
              className="w-16 h-16"
              style={{ color: isCompleted ? '#000080' : '#000000' }}
              strokeWidth={2}
            />
          )}
        </div>
        
        {/* Icon Label - black text unless selected */}
        <div 
          style={{
            fontSize: '22px',
            color: isActive ? 'white' : 'black',
            textAlign: 'center',
            fontFamily: 'Pixelated MS Sans Serif, Arial, sans-serif',
            textShadow: isActive ? '2px 2px 4px rgba(0,0,0,0.8)' : 'none',
            maxWidth: '144px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'normal',
            lineHeight: '1.2',
            padding: '4px'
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
            marginTop: '8px',
            width: '100%',
            height: '8px',
            background: '#DFDFDF',
            border: '2px inset #808080'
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

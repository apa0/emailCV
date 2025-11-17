import { type HandLandmark } from "@/hooks/useHandTracking";

interface HandSkeletonProps {
  landmarks: HandLandmark[] | null;
}

// Hand connections define which landmarks connect to form the hand skeleton
const HAND_CONNECTIONS = [
  // Wrist to palm
  [0, 1], [0, 5], [0, 9], [0, 13], [0, 17],
  // Thumb
  [1, 2], [2, 3], [3, 4],
  // Index finger
  [5, 6], [6, 7], [7, 8],
  // Middle finger
  [9, 10], [10, 11], [11, 12],
  // Ring finger
  [13, 14], [14, 15], [15, 16],
  // Pinky
  [17, 18], [18, 19], [19, 20],
  // Palm connections
  [5, 9], [9, 13], [13, 17],
];

export function HandSkeleton({ landmarks }: HandSkeletonProps) {
  if (!landmarks || landmarks.length < 21) return null;

  return (
    <svg
      className="fixed inset-0 w-full h-full pointer-events-none z-40"
      style={{ mixBlendMode: 'normal' }}
    >
      {/* Draw connection lines */}
      {HAND_CONNECTIONS.map(([start, end], index) => {
        const startPoint = landmarks[start];
        const endPoint = landmarks[end];
        
        return (
          <line
            key={`line-${index}`}
            x1={`${startPoint.x * 100}%`}
            y1={`${startPoint.y * 100}%`}
            x2={`${endPoint.x * 100}%`}
            y2={`${endPoint.y * 100}%`}
            stroke="rgb(59, 130, 246)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.8"
          />
        );
      })}

      {/* Draw landmark dots */}
      {landmarks.map((landmark, index) => {
        const isFingerTip = [4, 8, 12, 16, 20].includes(index);
        const radius = isFingerTip ? 6 : 4;
        
        return (
          <g key={`landmark-${index}`}>
            {/* Outer glow */}
            <circle
              cx={`${landmark.x * 100}%`}
              cy={`${landmark.y * 100}%`}
              r={radius + 3}
              fill="rgb(59, 130, 246)"
              opacity="0.3"
            />
            {/* Main dot */}
            <circle
              cx={`${landmark.x * 100}%`}
              cy={`${landmark.y * 100}%`}
              r={radius}
              fill="rgb(96, 165, 250)"
              stroke="rgb(59, 130, 246)"
              strokeWidth="2"
            />
          </g>
        );
      })}
    </svg>
  );
}

import { useState, useEffect, useRef } from "react";
import { type CornerZone } from "@shared/schema";

const DWELL_TIME_MS = 1500; // 1.5 seconds as per design guidelines

export function useDwellDetection(
  activeCorner: CornerZone,
  onDwellComplete: (corner: NonNullable<CornerZone>) => void
) {
  const [dwellProgress, setDwellProgress] = useState(0);
  const dwellTimerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const lastCornerRef = useRef<CornerZone>(null);
  const callbackRef = useRef(onDwellComplete);

  // Keep callback ref up to date
  useEffect(() => {
    callbackRef.current = onDwellComplete;
  }, [onDwellComplete]);

  useEffect(() => {
    // If corner changed, reset
    if (activeCorner !== lastCornerRef.current) {
      if (dwellTimerRef.current) {
        cancelAnimationFrame(dwellTimerRef.current);
        dwellTimerRef.current = null;
      }
      setDwellProgress(0);
      startTimeRef.current = null;
      lastCornerRef.current = activeCorner;
    }

    // If in a corner, start dwell timer
    if (activeCorner && !dwellTimerRef.current) {
      startTimeRef.current = Date.now();
      
      const updateProgress = () => {
        if (!startTimeRef.current) return;
        
        const elapsed = Date.now() - startTimeRef.current;
        const progress = Math.min((elapsed / DWELL_TIME_MS) * 100, 100);
        
        setDwellProgress(progress);

        if (progress >= 100) {
          callbackRef.current(activeCorner);
          setDwellProgress(0);
          startTimeRef.current = null;
          dwellTimerRef.current = null;
        } else {
          dwellTimerRef.current = requestAnimationFrame(updateProgress);
        }
      };

      dwellTimerRef.current = requestAnimationFrame(updateProgress);
    }

    // If left corner, cancel timer
    if (!activeCorner && dwellTimerRef.current) {
      cancelAnimationFrame(dwellTimerRef.current);
      dwellTimerRef.current = null;
      setDwellProgress(0);
      startTimeRef.current = null;
    }

    return () => {
      if (dwellTimerRef.current) {
        cancelAnimationFrame(dwellTimerRef.current);
      }
    };
  }, [activeCorner]);

  return dwellProgress;
}

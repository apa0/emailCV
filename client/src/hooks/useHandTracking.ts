import { useEffect, useState, useCallback, useRef } from "react";
import { FilesetResolver, HandLandmarker, HandLandmarkerResult } from "@mediapipe/tasks-vision";
import { type HandPosition, type GestureType, type CornerZone } from "@shared/schema";

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export function useHandTracking(videoElement: HTMLVideoElement | null) {
  const [handPosition, setHandPosition] = useState<HandPosition | null>(null);
  const [handLandmarks, setHandLandmarks] = useState<HandLandmark[] | null>(null);
  const [gesture, setGesture] = useState<GestureType>({ type: null, confidence: 0 });
  const [activeCorner, setActiveCorner] = useState<CornerZone>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const detectCornerZone = useCallback((x: number, y: number): CornerZone => {
    const threshold = 0.25; // 25% of screen from edges
    
    if (x < threshold && y < threshold) return "top-left";
    if (x > (1 - threshold) && y < threshold) return "top-right";
    if (x < threshold && y > (1 - threshold)) return "bottom-left";
    if (x > (1 - threshold) && y > (1 - threshold)) return "bottom-right";
    
    return null;
  }, []);

  const detectThumbsDown = useCallback((landmarks: any[]): boolean => {
    if (!landmarks || landmarks.length < 21) return false;

    // Thumb tip (4), thumb IP (3), wrist (0)
    const thumbTip = landmarks[4];
    const thumbIP = landmarks[3];
    const wrist = landmarks[0];
    
    // Index finger tip (8) and MCP (5)
    const indexTip = landmarks[8];
    const indexMCP = landmarks[5];

    // Thumbs down: thumb pointing down, other fingers curled
    const thumbPointingDown = thumbTip.y > thumbIP.y && thumbTip.y > wrist.y;
    const fingersCurled = indexTip.y < indexMCP.y;

    return thumbPointingDown && fingersCurled;
  }, []);

  const processResults = useCallback((results: HandLandmarkerResult) => {
    if (results.landmarks && results.landmarks.length > 0) {
      const landmarks = results.landmarks[0];
      
      // Mirror all landmarks for natural interaction
      const mirroredLandmarks: HandLandmark[] = landmarks.map((lm) => ({
        x: 1 - lm.x, // Mirror x-coordinate
        y: lm.y,
        z: lm.z,
      }));
      
      setHandLandmarks(mirroredLandmarks);
      
      // Get index finger tip (landmark 8) for cursor position
      const indexTip = mirroredLandmarks[8];
      
      const position: HandPosition = {
        x: indexTip.x,
        y: indexTip.y,
        confidence: 0.9, // MediaPipe provides good confidence
      };

      setHandPosition(position);
      
      // Detect corner zone with mirrored x
      const corner = detectCornerZone(indexTip.x, indexTip.y);
      setActiveCorner(corner);

      // Detect thumbs down gesture (use original landmarks for gesture detection)
      const isThumbsDown = detectThumbsDown(landmarks);
      setGesture({
        type: isThumbsDown ? "thumbs_down" : null,
        confidence: isThumbsDown ? 0.9 : 0,
      });
    } else {
      setHandPosition(null);
      setHandLandmarks(null);
      setActiveCorner(null);
      setGesture({ type: null, confidence: 0 });
    }
  }, [detectCornerZone, detectThumbsDown]);

  useEffect(() => {
    if (!videoElement) return;

    let isActive = true;

    async function initializeHandLandmarker() {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        
        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.7,
          minHandPresenceConfidence: 0.7,
          minTrackingConfidence: 0.7
        });

        handLandmarkerRef.current = handLandmarker;

        let lastVideoTime = -1;
        
        const detectHands = () => {
          if (!isActive || !videoElement || !handLandmarkerRef.current) return;

          const currentTime = videoElement.currentTime;
          
          if (currentTime !== lastVideoTime) {
            lastVideoTime = currentTime;
            
            const results = handLandmarkerRef.current.detectForVideo(
              videoElement,
              performance.now()
            );
            
            processResults(results);
          }

          animationFrameRef.current = requestAnimationFrame(detectHands);
        };

        detectHands();
      } catch (error) {
        console.error("Error initializing hand landmarker:", error);
      }
    }

    initializeHandLandmarker();

    return () => {
      isActive = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close();
      }
    };
  }, [videoElement, processResults]);

  return {
    handPosition,
    handLandmarks,
    gesture,
    activeCorner,
  };
}

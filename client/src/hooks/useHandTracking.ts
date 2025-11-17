import { useEffect, useState, useCallback, useRef } from "react";
import { Hands, Results } from "@mediapipe/hands";
import { Camera } from "@mediapipe/camera_utils";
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
  const handsRef = useRef<Hands | null>(null);
  const cameraRef = useRef<Camera | null>(null);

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

  const detectThumbsUp = useCallback((landmarks: any[]): boolean => {
    if (!landmarks || landmarks.length < 21) return false;

    // Thumb tip (4), thumb IP (3), wrist (0)
    const thumbTip = landmarks[4];
    const thumbIP = landmarks[3];
    const wrist = landmarks[0];
    
    // Index finger tip (8) and MCP (5)
    const indexTip = landmarks[8];
    const indexMCP = landmarks[5];

    // Thumbs up: thumb pointing up, other fingers curled
    const thumbPointingUp = thumbTip.y < thumbIP.y && thumbTip.y < wrist.y;
    const fingersCurled = indexTip.y < indexMCP.y;

    return thumbPointingUp && fingersCurled;
  }, []);

  const onResults = useCallback((results: Results) => {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0];
      
      // Mirror all landmarks for natural interaction
      const mirroredLandmarks: HandLandmark[] = landmarks.map((lm: any) => ({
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

      // Detect gestures (use original landmarks for gesture detection)
      const isThumbsDown = detectThumbsDown(landmarks);
      const isThumbsUp = detectThumbsUp(landmarks);
      
      setGesture({
        type: isThumbsDown ? "thumbs_down" : isThumbsUp ? "thumbs_up" : null,
        confidence: (isThumbsDown || isThumbsUp) ? 0.9 : 0,
      });
    } else {
      setHandPosition(null);
      setHandLandmarks(null);
      setActiveCorner(null);
      setGesture({ type: null, confidence: 0 });
    }
  }, [detectCornerZone, detectThumbsDown, detectThumbsUp]);

  useEffect(() => {
    if (!videoElement) return;

    const hands = new Hands({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      },
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7,
    });

    hands.onResults(onResults);
    handsRef.current = hands;

    const camera = new Camera(videoElement, {
      onFrame: async () => {
        if (handsRef.current) {
          await handsRef.current.send({ image: videoElement });
        }
      },
      width: 640,
      height: 480,
    });

    camera.start();
    cameraRef.current = camera;

    return () => {
      if (cameraRef.current) {
        cameraRef.current.stop();
      }
      if (handsRef.current) {
        handsRef.current.close();
      }
    };
  }, [videoElement, onResults]);

  return {
    handPosition,
    handLandmarks,
    gesture,
    activeCorner,
  };
}

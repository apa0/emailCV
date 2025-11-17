import { useEffect, useRef, useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { FilesetResolver, HandLandmarker, HandLandmarkerResult } from "@mediapipe/tasks-vision";
import { HandCursor } from "@/components/HandCursor";
import { HandSkeleton } from "@/components/HandSkeleton";
import { type HandPosition } from "@shared/schema";
import envelopeIcon from "@assets/message_envelope_open-0_1763365393447.png";

export default function Home() {
  const [, setLocation] = useLocation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [handPosition, setHandPosition] = useState<HandPosition | null>(null);
  const [handLandmarks, setHandLandmarks] = useState<any[] | null>(null);
  const [thumbsUpDetected, setThumbsUpDetected] = useState(false);
  const thumbsUpTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Check Gmail connection status
  const { data: gmailStatus } = useQuery<{ connected: boolean; needsAuth: boolean }>({
    queryKey: ['/api/gmail/status'],
    refetchInterval: 5000,
  });

  const isGmailConnected = gmailStatus?.connected;

  // Redirect to demo if already connected
  useEffect(() => {
    if (isGmailConnected) {
      setLocation('/demo');
    }
  }, [isGmailConnected, setLocation]);

  const detectThumbsUp = useCallback((landmarks: any[]): boolean => {
    if (!landmarks || landmarks.length < 21) return false;

    // Thumb tip (4), thumb IP (3), wrist (0)
    const thumbTip = landmarks[4];
    const thumbIP = landmarks[3];
    const wrist = landmarks[0];
    
    // Other finger tips and MCPs
    const indexTip = landmarks[8];
    const indexMCP = landmarks[5];
    const middleTip = landmarks[12];
    const middleMCP = landmarks[9];
    const ringTip = landmarks[16];
    const ringMCP = landmarks[13];
    const pinkyTip = landmarks[20];
    const pinkyMCP = landmarks[17];

    // Thumbs up: thumb pointing up, other fingers curled
    const thumbPointingUp = thumbTip.y < thumbIP.y && thumbTip.y < wrist.y;
    const indexCurled = indexTip.y > indexMCP.y;
    const middleCurled = middleTip.y > middleMCP.y;
    const ringCurled = ringTip.y > ringMCP.y;
    const pinkyCurled = pinkyTip.y > pinkyMCP.y;

    return thumbPointingUp && indexCurled && middleCurled && ringCurled && pinkyCurled;
  }, []);

  const processResults = useCallback((results: HandLandmarkerResult) => {
    if (results.landmarks && results.landmarks.length > 0) {
      const landmarks = results.landmarks[0];
      
      // Mirror all landmarks for natural interaction
      const mirroredLandmarks = landmarks.map((lm) => ({
        x: 1 - lm.x,
        y: lm.y,
        z: lm.z,
      }));
      
      setHandLandmarks(mirroredLandmarks);
      
      // Get index finger tip for cursor position
      const indexTip = mirroredLandmarks[8];
      
      setHandPosition({
        x: indexTip.x,
        y: indexTip.y,
        confidence: 0.9,
      });

      // Detect thumbs up (use original landmarks)
      const isThumbsUp = detectThumbsUp(landmarks);
      if (isThumbsUp) {
        setThumbsUpDetected(true);
      } else {
        setThumbsUpDetected(false);
      }
    } else {
      setHandPosition(null);
      setHandLandmarks(null);
      setThumbsUpDetected(false);
    }
  }, [detectThumbsUp]);

  // Initialize camera and hand tracking
  useEffect(() => {
    if (!videoRef.current) return;

    let isActive = true;
    let handLandmarker: HandLandmarker | null = null;
    let animationFrameId: number | null = null;

    async function initializeHandLandmarker() {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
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

        // Start webcam
        if (videoRef.current) {
          const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 1280, height: 720 } 
          });
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        let lastVideoTime = -1;
        
        const detectHands = () => {
          if (!isActive || !videoRef.current || !handLandmarker) return;

          const currentTime = videoRef.current.currentTime;
          
          if (currentTime !== lastVideoTime) {
            lastVideoTime = currentTime;
            
            const results = handLandmarker.detectForVideo(
              videoRef.current,
              performance.now()
            );
            
            processResults(results);
          }

          animationFrameId = requestAnimationFrame(detectHands);
        };

        detectHands();
      } catch (error) {
        console.error("Error initializing hand landmarker:", error);
      }
    }

    initializeHandLandmarker();

    return () => {
      isActive = false;
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      if (handLandmarker) {
        handLandmarker.close();
      }
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [processResults]);

  const handleConnect = async () => {
    try {
      setIsConnecting(true);
      const response = await fetch('/api/oauth/google/start');
      const data = await response.json();
      
      if (data.authUrl) {
        window.location.href = data.authUrl;
      }
    } catch (error) {
      console.error('Error starting OAuth flow:', error);
      setIsConnecting(false);
    }
  };

  // Trigger connect when thumbs-up is held for 1 second
  useEffect(() => {
    if (thumbsUpDetected && !isConnecting) {
      // Clear any existing timer
      if (thumbsUpTimerRef.current) {
        clearTimeout(thumbsUpTimerRef.current);
      }
      
      // Start a new timer
      thumbsUpTimerRef.current = setTimeout(() => {
        handleConnect();
      }, 1000); // 1 second dwell time
    } else {
      // Clear timer if thumbs-up is not detected
      if (thumbsUpTimerRef.current) {
        clearTimeout(thumbsUpTimerRef.current);
        thumbsUpTimerRef.current = null;
      }
    }

    return () => {
      if (thumbsUpTimerRef.current) {
        clearTimeout(thumbsUpTimerRef.current);
      }
    };
  }, [thumbsUpDetected, isConnecting]);

  return (
    <div className="w-screen h-screen overflow-hidden relative bg-black">
      {/* Camera background */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: 'scaleX(-1)' }}
        data-testid="camera-feed"
      />
      {/* Dark overlay for better contrast */}
      <div className="absolute inset-0 bg-black/30" />

      {/* Hand tracking visualizations */}
      <HandCursor position={handPosition} />
      <HandSkeleton landmarks={handLandmarks} />

      {/* Thumbs-up indicator */}
      {thumbsUpDetected && (
        <div 
          style={{
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 100,
            padding: '12px 24px',
            background: '#000080',
            color: 'white',
            fontFamily: 'Pixelated MS Sans Serif, Arial, sans-serif',
            fontSize: '14px',
            fontWeight: 'bold',
            border: '2px solid white',
            boxShadow: '2px 2px 0 rgba(0, 0, 0, 0.3)'
          }}
        >
          👍 Hold for 1 second to connect...
        </div>
      )}

      {/* Centered Windows 98 popup */}
      <div className="absolute inset-0 flex items-center justify-center z-10">
        <div className="window" style={{ width: '500px', maxWidth: '90vw' }}>
          <div className="title-bar">
            <div className="title-bar-text">Welcome to Swipe Email</div>
            <div className="title-bar-controls">
              <button aria-label="Close" disabled></button>
            </div>
          </div>
          <div className="window-body" style={{ padding: '40px', textAlign: 'center' }}>
            <div style={{ marginBottom: '32px' }}>
              <h1 style={{ 
                fontSize: '24px', 
                fontWeight: 'bold', 
                marginBottom: '16px',
                fontFamily: 'Pixelated MS Sans Serif, Arial, sans-serif',
                color: '#000080'
              }}>
                Gesture-Controlled Email Sorting
              </h1>
              <p style={{ 
                fontSize: '14px', 
                marginBottom: '8px',
                fontFamily: 'Pixelated MS Sans Serif, Arial, sans-serif'
              }}>
                Sort your emails with hand gestures
              </p>
              <p style={{ 
                fontSize: '12px', 
                color: '#666',
                fontFamily: 'Pixelated MS Sans Serif, Arial, sans-serif'
              }}>
                Click the button below or give a 👍 thumbs-up to connect
              </p>
            </div>

            {/* Big Connect to Gmail button */}
            <button
              onClick={handleConnect}
              disabled={isConnecting}
              style={{
                padding: '20px 40px',
                fontSize: '18px',
                fontWeight: 'bold',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '12px',
                fontFamily: 'Pixelated MS Sans Serif, Arial, sans-serif'
              }}
              data-testid="button-connect-gmail"
            >
              <img 
                src={envelopeIcon} 
                alt="Gmail" 
                style={{ 
                  width: '32px', 
                  height: '32px',
                  imageRendering: 'pixelated'
                }} 
              />
              {isConnecting ? "Connecting..." : "Connect to Gmail"}
            </button>

            <div style={{ 
              marginTop: '24px', 
              fontSize: '11px', 
              color: '#666',
              fontFamily: 'Pixelated MS Sans Serif, Arial, sans-serif'
            }}>
              <p>Move your hand to different corners to sort emails:</p>
              <p>📝 Reply • 📌 Important • ✉️ Archive • 🗑️ Delete</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

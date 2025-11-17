import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Camera } from "@mediapipe/camera_utils";
import { Hands } from "@mediapipe/hands";
import envelopeIcon from "@assets/message_envelope_open-0_1763365393447.png";

export default function Home() {
  const [, setLocation] = useLocation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isConnecting, setIsConnecting] = useState(false);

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

  // Initialize camera for background
  useEffect(() => {
    if (!videoRef.current) return;

    const hands = new Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    hands.onResults(() => {
      // We don't need to process results, just show the camera
    });

    const camera = new Camera(videoRef.current, {
      onFrame: async () => {
        if (videoRef.current) {
          await hands.send({ image: videoRef.current });
        }
      },
      width: 1280,
      height: 720,
    });

    camera.start();

    return () => {
      camera.stop();
    };
  }, []);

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
                Connect your Gmail account to get started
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

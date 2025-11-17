import { useEffect, useRef } from "react";

interface WebcamFeedProps {
  onVideoReady: (video: HTMLVideoElement) => void;
}

export function WebcamFeed({ onVideoReady }: WebcamFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play();
            onVideoReady(videoRef.current!);
          };
        }
      } catch (error) {
        console.error("Error accessing webcam:", error);
      }
    };

    startCamera();

    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [onVideoReady]);

  return (
    <div className="fixed bottom-8 left-8 w-40 h-30 rounded-lg overflow-hidden border-2 border-border shadow-lg z-40 bg-card">
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        playsInline
        muted
        data-testid="webcam-feed"
      />
    </div>
  );
}

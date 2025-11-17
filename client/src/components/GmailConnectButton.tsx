import { Button } from "@/components/ui/button";
import { SiGmail } from "react-icons/si";
import { useState } from "react";

export function GmailConnectButton() {
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = async () => {
    try {
      setIsConnecting(true);
      // Get OAuth URL from backend
      const response = await fetch('/api/oauth/google/start');
      const data = await response.json();
      
      if (data.authUrl) {
        // Redirect to Google OAuth consent screen
        window.location.href = data.authUrl;
      }
    } catch (error) {
      console.error('Error starting OAuth flow:', error);
      setIsConnecting(false);
    }
  };

  return (
    <div className="fixed top-8 right-8 z-40">
      <Button
        onClick={handleConnect}
        disabled={isConnecting}
        className="px-6 py-3 gap-2"
        data-testid="button-connect-gmail"
      >
        <SiGmail className="w-5 h-5" />
        {isConnecting ? "Connecting..." : "Connect Gmail"}
      </Button>
    </div>
  );
}

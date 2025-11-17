import { Button } from "@/components/ui/button";
import { SiGmail } from "react-icons/si";

interface GmailConnectButtonProps {
  onConnect: () => void;
  isConnecting: boolean;
}

export function GmailConnectButton({ onConnect, isConnecting }: GmailConnectButtonProps) {
  return (
    <div className="fixed top-8 right-8 z-40">
      <Button
        onClick={onConnect}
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

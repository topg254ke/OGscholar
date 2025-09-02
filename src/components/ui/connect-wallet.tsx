import { Button } from "@/components/ui/button";
import { useWallet } from "@/hooks/useWallet";
import { Wallet, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ConnectWalletProps {
  className?: string;
  showLabel?: boolean;
  variant?: "default" | "outline" | "ghost";
}

export function ConnectWallet({ 
  className, 
  showLabel = true, 
  variant = "default" 
}: ConnectWalletProps) {
  const { address, isConnected, isConnecting, connect, disconnect, shortAddress } = useWallet();

  if (isConnected && address) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant={variant} className={cn("gap-2", className)}>
            <Wallet className="h-4 w-4" />
            {showLabel && shortAddress}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={disconnect} className="gap-2 text-destructive">
            <LogOut className="h-4 w-4" />
            Disconnect
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Button
      onClick={connect}
      disabled={isConnecting}
      variant={variant}
      className={cn("gap-2", className)}
    >
      <Wallet className="h-4 w-4" />
      {showLabel && (isConnecting ? "Connecting..." : "Connect Wallet")}
    </Button>
  );
}
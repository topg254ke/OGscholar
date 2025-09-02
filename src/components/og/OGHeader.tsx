import { ConnectWallet } from "@/components/ui/connect-wallet";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useWallet } from "@/hooks/useWallet";
import { useNavigate, useLocation } from "react-router-dom";
import ogScholarLogo from "@/assets/og-scholar-logo.png";

export function OGHeader() {
  const { user, signOut } = useAuth();
  const { isConnected } = useWallet();
  const navigate = useNavigate();
  const location = useLocation();

  const handleAuthAction = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/auth');
    }
  };

  const handleWalletConnect = () => {
    if (!user) {
      navigate('/auth');
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/')}>
          <img 
            src={ogScholarLogo} 
            alt="OG Scholar" 
            className="h-8 w-auto"
          />
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          <Button variant="ghost" onClick={() => navigate('/')}>
            Home
          </Button>
          {user && (
            <>
              <Button variant="ghost" onClick={() => navigate('/dashboard')}>
                Dashboard
              </Button>
              <Button variant="ghost" onClick={() => navigate('/capsules')}>
                My Capsules
              </Button>
            </>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center space-x-3">
          {user ? (
            <>
              <div onClick={handleWalletConnect}>
                <ConnectWallet />
              </div>
              <Button variant="outline" onClick={signOut}>
                Sign Out
              </Button>
            </>
          ) : (
            <>
              {location.pathname !== '/auth' && (
                <div onClick={handleWalletConnect}>
                  <ConnectWallet />
                </div>
              )}
              <Button onClick={handleAuthAction}>
                {location.pathname === '/auth' ? 'Dashboard' : 'Sign In'}
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
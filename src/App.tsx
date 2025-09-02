import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { WagmiProvider } from 'wagmi';
import { WalletProvider } from "@/hooks/useWallet";
import { config } from "@/config/wagmi";
import OGLanding from "./pages/OGLanding";
import AuthPage from "./components/auth/AuthPage";
import Dashboard from "./pages/Dashboard";
import ProcessingPage from "./pages/ProcessingPage";
import UploadPage from "./pages/UploadPage";
import KnowledgeCapsules from "./pages/KnowledgeCapsules";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-background">Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <WagmiProvider config={config}>
      <AuthProvider>
        <WalletProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<OGLanding />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/upload" element={<ProtectedRoute><UploadPage /></ProtectedRoute>} />
                <Route path="/processing/:paperId" element={<ProtectedRoute><ProcessingPage /></ProtectedRoute>} />
                <Route path="/capsules" element={<ProtectedRoute><KnowledgeCapsules /></ProtectedRoute>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </WalletProvider>
      </AuthProvider>
    </WagmiProvider>
  </QueryClientProvider>
);

export default App;

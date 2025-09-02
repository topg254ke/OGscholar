import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OGHeader } from "@/components/og/OGHeader";
import { useAuth } from "@/hooks/useAuth";
import { useWallet } from "@/hooks/useWallet";
import { useNavigate } from "react-router-dom";
import { 
  FileText, 
  Brain, 
  Database, 
  Award,
  Upload,
  Zap,
  Shield,
  ArrowRight,
  Sparkles
} from "lucide-react";
import ogScholarLogo from "@/assets/og-scholar-logo.png";

export default function OGLanding() {
  const { user } = useAuth();
  const { isConnected } = useWallet();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    if (!user) {
      navigate('/auth');
    } else {
      navigate('/dashboard');
    }
  };

  const features = [
    {
      icon: Brain,
      title: "0G Compute AI",
      description: "Advanced AI analysis powered by 0G Network for deep document understanding and summary generation.",
      color: "bg-accent"
    },
    {
      icon: Database,
      title: "0G Storage",
      description: "Decentralized storage on 0G Network ensures your knowledge assets are permanently preserved.",
      color: "bg-primary"
    },
    {
      icon: Award,
      title: "Knowledge Capsule NFTs", 
      description: "Mint unique NFTs that represent ownership of your processed academic knowledge.",
      color: "bg-accent"
    }
  ];

  const steps = [
    {
      step: "01",
      title: "Connect Wallet",
      description: "Link your MetaMask or TON wallet to get started",
      icon: Shield
    },
    {
      step: "02", 
      title: "Upload PDF",
      description: "Drag and drop your research paper for analysis",
      icon: Upload
    },
    {
      step: "03",
      title: "AI Processing",
      description: "0G Compute extracts insights and generates summaries",
      icon: Zap
    },
    {
      step: "04",
      title: "Mint NFT",
      description: "Create your Knowledge Capsule NFT on blockchain",
      icon: Sparkles
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <OGHeader />
      
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-4xl mx-auto"
        >
       
          <h1 className="text-5xl md:text-7xl font-bold mb-6 gradient-text">
            Transform Research into 
            <span className="block text-accent">Knowledge Assets</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 leading-relaxed">
            Upload academic papers, get AI-powered insights via 0G Compute, 
            store permanently on 0G Storage, and mint Knowledge Capsule NFTs.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="text-lg px-8 py-6 hover-glow"
              onClick={handleGetStarted}
            >
              Get Started
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="text-lg px-8 py-6"
            >
              View Demo
            </Button>
          </div>

          {user && !isConnected && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-6"
            >
              <Badge variant="secondary" className="text-sm px-4 py-2">
                💡 Connect your wallet to start processing papers
              </Badge>
            </motion.div>
          )}
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-3xl md:text-5xl font-bold text-center mb-16">
            How It <span className="text-accent">Works</span>
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
              >
                <Card className="text-center hover-glow">
                  <CardHeader>
                    <div className="mx-auto mb-4 p-3 rounded-full bg-primary/10 w-fit">
                      <step.icon className="h-8 w-8 text-primary" />
                    </div>
                    <Badge variant="outline" className="mx-auto w-fit mb-2">
                      {step.step}
                    </Badge>
                    <CardTitle className="text-xl">{step.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">
                      {step.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-3xl md:text-5xl font-bold text-center mb-4">
            Powered by <span className="text-accent">0G Network</span>
          </h2>
          <p className="text-xl text-muted-foreground text-center mb-16 max-w-3xl mx-auto">
            Leveraging cutting-edge decentralized infrastructure for AI computation and permanent storage
          </p>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
              >
                <Card className="h-full hover-glow">
                  <CardHeader>
                    <div className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center mb-4`}>
                      <feature.icon className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <Card className="max-w-4xl mx-auto p-12 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-3xl md:text-4xl font-bold mb-4">
                Ready to Transform Your Research?
              </CardTitle>
              <CardDescription className="text-xl mb-8">
                Join the future of academic knowledge preservation and monetization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                size="lg" 
                className="text-lg px-12 py-6 hover-glow"
                onClick={handleGetStarted}
              >
                Start Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </section>
    </div>
  );
}
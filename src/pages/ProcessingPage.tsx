import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { 
  Upload, 
  Brain, 
  Sparkles, 
  Database, 
  Coins, 
  CheckCircle2, 
  ArrowLeft,
  FileText,
  Loader2
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/use-toast';

interface ProcessingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  status: 'pending' | 'active' | 'completed' | 'error';
}

const ProcessingPage = () => {
  const { paperId } = useParams<{ paperId: string }>();
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [paper, setPaper] = useState<any>(null);
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const steps: ProcessingStep[] = [
    {
      id: 'upload',
      title: 'Upload Complete',
      description: 'PDF file uploaded successfully',
      icon: Upload,
      status: 'completed'
    },
    {
      id: 'extract',
      title: 'Text Extraction',
      description: 'Extracting content from PDF',
      icon: FileText,
      status: 'pending'
    },
    {
      id: 'analyze',
      title: 'AI Analysis',
      description: 'Deep learning analysis in progress',
      icon: Brain,
      status: 'pending'
    },
    {
      id: 'summarize',
      title: 'Summarization',
      description: 'Generating intelligent summary',
      icon: Sparkles,
      status: 'pending'
    },
    {
      id: 'store',
      title: '0G Storage',
      description: 'Securing on decentralized storage',
      icon: Database,
      status: 'pending'
    }
  ];

  useEffect(() => {
    if (!paperId || !user) {
      navigate('/upload');
      return;
    }

    fetchPaper();
  }, [paperId, user, navigate]);

  useEffect(() => {
    if (paper && paper.upload_status === 'pending') {
      startProcessing();
    } else if (paper && paper.upload_status === 'completed') {
      navigate(`/summary/${paperId}`);
    }
  }, [paper, paperId, navigate]);

  const fetchPaper = async () => {
    try {
      const { data, error } = await supabase
        .from('papers')
        .select('*')
        .eq('id', paperId)
        .eq('user_id', user?.id)
        .single();

      if (error) {
        console.error('Error fetching paper:', error);
        toast({
          title: "Error",
          description: "Paper not found or access denied.",
          variant: "destructive"
        });
        navigate('/upload');
        return;
      }

      setPaper(data);
      setProgress(data.processing_progress || 0);
      
      // Set current step based on progress
      if (data.processing_progress >= 75) {
        setCurrentStep(4);
      } else if (data.processing_progress >= 50) {
        setCurrentStep(3);
      } else if (data.processing_progress >= 25) {
        setCurrentStep(2);
      } else {
        setCurrentStep(1);
      }
    } catch (error) {
      console.error('Error:', error);
      navigate('/upload');
    }
  };

  const startProcessing = async () => {
    if (processing || !paper) return;
    
    setProcessing(true);
    
    try {
      // Simulate progress updates while processing
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          const newProgress = Math.min(prev + Math.random() * 5, 95);
          
          // Update current step based on progress
          if (newProgress >= 75) {
            setCurrentStep(4);
          } else if (newProgress >= 50) {
            setCurrentStep(3);
          } else if (newProgress >= 25) {
            setCurrentStep(2);
          } else {
            setCurrentStep(1);
          }
          
          return newProgress;
        });
      }, 1000);

      // Get the PDF file from storage
      const { data: fileData, error: downloadError } = await supabase.storage
        .from('papers')
        .download(paper.file_path);

      if (downloadError) {
        throw downloadError;
      }

      // Extract PDF content using proper PDF parser
      const file = new File([fileData], paper.file_name, { type: 'application/pdf' });
      const { extractPDFContent } = await import('@/utils/pdfParser');
      const pdfContent = await extractPDFContent(file);
      const text = pdfContent.text;
      
      // Call the process-paper edge function
      const { data: processResult, error: processError } = await supabase.functions
        .invoke('process-paper', {
          body: {
            paperId: paper.id,
            pdfText: text,
            paperTitle: paper.title,
            summaryType: 'standard'
          }
        });

      clearInterval(progressInterval);

      if (processError) {
        throw processError;
      }

      if (processResult.success) {
        setProgress(100);
        setCurrentStep(4);
        
        toast({
          title: "Processing Complete!",
          description: "Your research paper has been successfully analyzed.",
        });

        setTimeout(() => {
          navigate(`/summary/${paperId}`);
        }, 2000);
      } else {
        throw new Error(processResult.error || 'Processing failed');
      }

    } catch (error: any) {
      console.error('Processing error:', error);
      
      toast({
        title: "Processing Failed",
        description: error.message || "An error occurred while processing your paper.",
        variant: "destructive"
      });

      // Update paper status to failed
      await supabase
        .from('papers')
        .update({ upload_status: 'failed' })
        .eq('id', paperId);

    } finally {
      setProcessing(false);
    }
  };

  const getStepStatus = (stepIndex: number): ProcessingStep['status'] => {
    if (stepIndex === 0) return 'completed'; // Upload is always completed
    if (stepIndex < currentStep) return 'completed';
    if (stepIndex === currentStep) return processing ? 'active' : 'pending';
    return 'pending';
  };

  if (!paper) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/5 blur-3xl animate-glow-pulse"></div>
        <div className="absolute bottom-1/3 right-1/3 w-72 h-72 rounded-full bg-secondary/5 blur-3xl animate-glow-pulse delay-1000"></div>
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/upload')}
              className="hover-glow"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold font-space-grotesk gradient-text">
                Processing Paper
              </h1>
              <p className="text-muted-foreground mt-1">
                AI-powered analysis in progress
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
          {/* Paper Info */}
          <Card className="knowledge-card">
            <CardHeader>
              <CardTitle className="font-space-grotesk">{paper.title}</CardTitle>
              <CardDescription>
                File: {paper.file_name} • Size: {(paper.file_size / (1024 * 1024)).toFixed(2)} MB
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Processing Progress</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            </CardContent>
          </Card>

          {/* Processing Steps */}
          <Card className="knowledge-card">
            <CardHeader>
              <CardTitle className="font-space-grotesk">Processing Pipeline</CardTitle>
              <CardDescription>
                Your research paper is being transformed into a Knowledge Capsule
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {steps.map((step, index) => {
                  const status = getStepStatus(index);
                  const StepIcon = step.icon;
                  
                  return (
                    <div key={step.id} className="flex items-center space-x-4">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                          status === 'completed'
                            ? 'border-primary bg-primary text-primary-foreground glow-border'
                            : status === 'active'
                            ? 'border-primary bg-primary/10 text-primary animate-glow-pulse'
                            : 'border-muted text-muted-foreground'
                        }`}
                      >
                        {status === 'active' ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : status === 'completed' ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <StepIcon className="w-5 h-5" />
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <h3 className={`font-semibold ${
                          status === 'active' ? 'text-primary' : 
                          status === 'completed' ? 'text-foreground' : 'text-muted-foreground'
                        }`}>
                          {step.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {step.description}
                        </p>
                      </div>

                      {status === 'active' && (
                        <div className="text-sm text-primary font-medium animate-pulse">
                          Processing...
                        </div>
                      )}
                      
                      {status === 'completed' && (
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Status Message */}
          <Card className="knowledge-card text-center">
            <CardContent className="pt-6">
              {processing ? (
                <div className="space-y-2">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                  <p className="text-lg font-medium">
                    AI is analyzing your research paper...
                  </p>
                  <p className="text-sm text-muted-foreground">
                    This may take a few minutes depending on the paper length
                  </p>
                </div>
              ) : progress === 100 ? (
                <div className="space-y-2">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-green-500" />
                  <p className="text-lg font-medium text-green-500">
                    Processing Complete!
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Redirecting to your summary...
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <Brain className="w-8 h-8 mx-auto text-primary animate-pulse" />
                  <p className="text-lg font-medium">
                    Preparing to process your paper...
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProcessingPage;
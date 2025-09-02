import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OGHeader } from "@/components/og/OGHeader";
import { useAuth } from "@/hooks/useAuth";
import { useWallet } from "@/hooks/useWallet";
import { useNavigate } from "react-router-dom";
import { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  Upload,
  FileText,
  Brain,
  Award,
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp
} from "lucide-react";
import { extractPDFContent, type ExtractedPDFContent } from "@/utils/pdfParser";

interface Paper {
  id: string;
  title: string;
  file_name: string;
  file_size: number;
  upload_status: string;
  processing_progress: number;
  created_at: string;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { isConnected } = useWallet();
  const navigate = useNavigate();
  const [papers, setPapers] = useState<Paper[]>([]);
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!user) {
      toast.error("Please sign in first");
      return;
    }

    const file = acceptedFiles[0];
    if (!file) return;

    // Validate file
    if (file.type !== 'application/pdf') {
      toast.error("Only PDF files are supported");
      return;
    }

    if (file.size > 50 * 1024 * 1024) { // 50MB limit
      toast.error("File size must be less than 50MB");
      return;
    }

    try {
      setUploading(true);
      toast.info("Uploading PDF to storage...");

      // Upload to Supabase Storage first
      const fileName = `${Date.now()}-${file.name}`;
      const filePath = `${user.id}/${fileName}`;
      const { error: uploadError } = await supabase.storage
        .from('papers')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      // Create paper record with basic info
      const { data: paperData, error: insertError } = await supabase
        .from('papers')
        .insert({
          user_id: user.id,
          title: file.name.replace('.pdf', ''),
          file_name: file.name,
          file_path: filePath,
          file_size: file.size,
          upload_status: 'completed',
          processing_progress: 0,
        })
        .select()
        .single();

      if (insertError) {
        throw insertError;
      }

      toast.success("PDF uploaded successfully! Starting processing...");
      
      // Start background processing with PDF extraction
      const { error: processError } = await supabase.functions.invoke('process-paper', {
        body: {
          paperId: paperData.id,
          paperTitle: file.name.replace('.pdf', ''),
          summaryType: 'detailed'
        }
      });

      if (processError) {
        console.error('Processing error:', processError);
        toast.error("Processing failed, but your paper has been uploaded");
      } else {
        toast.success("Processing started! Check back in a few minutes.");
        navigate(`/processing/${paperData.id}`);
      }

      // Refresh papers list
      fetchPapers();

    } catch (error) {
      console.error('Upload error:', error);
      toast.error("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }, [user, isConnected, navigate]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1,
    disabled: uploading || !user
  });

  const fetchPapers = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('papers')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching papers:', error);
      return;
    }

    setPapers(data || []);
  };

  useEffect(() => {
    if (user) {
      fetchPapers();
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <OGHeader />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in to access your dashboard</h1>
          <Button onClick={() => navigate('/auth')}>Sign In</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <OGHeader />
      
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Welcome back, <span className="text-accent">{user.email}</span>
            </h1>
            <p className="text-muted-foreground">
              Upload research papers and create Knowledge Capsule NFTs
            </p>
          </div>

          {/* Wallet Status Alert */}
          {!isConnected && (
            <Card className="mb-8 border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/20">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-orange-500" />
                  <CardTitle className="text-orange-700 dark:text-orange-300">
                    Connect Your Wallet
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-orange-600 dark:text-orange-400">
                  Connect your wallet to mint Knowledge Capsule NFTs (not required for uploading papers)
                </CardDescription>
              </CardContent>
            </Card>
          )}

          {/* Upload Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Research Paper
              </CardTitle>
              <CardDescription>
                Upload a PDF research paper to start the AI analysis and NFT minting process
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                {...getRootProps()}
                className={`
                  border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors
                  ${isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}
                  ${(!user || uploading) ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center gap-4">
                  <div className="p-4 rounded-full bg-primary/10">
                    <FileText className="h-8 w-8 text-primary" />
                  </div>
                  
                  {uploading ? (
                    <div className="text-center">
                      <p className="text-lg font-medium mb-2">Uploading...</p>
                      <p className="text-sm text-muted-foreground">Your file is being processed</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <p className="text-lg font-medium mb-2">
                        {isDragActive ? "Drop your PDF here" : "Drag & drop a PDF or click to browse"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Maximum file size: 50MB • Supported format: PDF
                      </p>
                      {!user && (
                        <Badge variant="secondary" className="mt-2">
                          Sign in required
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Papers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <span className="text-2xl font-bold">{papers.length}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Processing</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-orange-500" />
                  <span className="text-2xl font-bold">
                    {papers.filter(p => p.upload_status === 'processing').length}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-2xl font-bold">
                    {papers.filter(p => p.upload_status === 'completed').length}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">NFTs Minted</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-accent" />
                  <span className="text-2xl font-bold">0</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Papers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Recent Papers
              </CardTitle>
              <CardDescription>
                Your uploaded research papers and their processing status
              </CardDescription>
            </CardHeader>
            <CardContent>
              {papers.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No papers uploaded yet</p>
                  <p className="text-sm">Upload your first research paper to get started</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {papers.slice(0, 5).map((paper) => (
                    <div key={paper.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded bg-primary/10">
                          <FileText className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{paper.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(paper.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={
                          paper.upload_status === 'completed' ? 'default' :
                          paper.upload_status === 'processing' ? 'secondary' : 'outline'
                        }>
                          {paper.upload_status}
                        </Badge>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => navigate(`/processing/${paper.id}`)}
                        >
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
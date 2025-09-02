import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, FileText, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface UploadedFile {
  file: File;
  title: string;
  size: string;
  status: 'ready' | 'uploading' | 'uploaded' | 'error';
}

const UploadPage = () => {
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      // Validate file type
      if (file.type !== 'application/pdf') {
        toast({
          title: "Invalid File Type",
          description: "Please upload a PDF file only.",
          variant: "destructive"
        });
        return;
      }

      // Validate file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please upload a file smaller than 50MB.",
          variant: "destructive"
        });
        return;
      }

      setUploadedFile({
        file,
        title: file.name.replace('.pdf', ''),
        size: formatFileSize(file.size),
        status: 'ready'
      });
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1
  });

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleUpload = async () => {
    if (!uploadedFile || !user) {
      toast({
        title: "Error",
        description: "Please select a file and make sure you're logged in.",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    setUploadedFile(prev => prev ? { ...prev, status: 'uploading' } : null);

    try {
      // Upload file to Supabase storage
      const fileExtension = 'pdf';
      const fileName = `${Date.now()}-${uploadedFile.file.name}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('papers')
        .upload(filePath, uploadedFile.file);

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw uploadError;
      }

      // Create paper record in database
      const { data: paperData, error: dbError } = await supabase
        .from('papers')
        .insert({
          user_id: user.id,
          title: uploadedFile.title,
          file_name: uploadedFile.file.name,
          file_size: uploadedFile.file.size,
          file_path: filePath,
          upload_status: 'pending'
        })
        .select()
        .single();

      if (dbError) {
        console.error('Database error:', dbError);
        throw dbError;
      }

      setUploadedFile(prev => prev ? { ...prev, status: 'uploaded' } : null);

      toast({
        title: "Upload Successful!",
        description: "Your paper has been uploaded. Starting AI analysis...",
      });

      // Navigate to processing page
      setTimeout(() => {
        navigate(`/processing/${paperData.id}`);
      }, 1500);

    } catch (error: any) {
      console.error('Upload failed:', error);
      setUploadedFile(prev => prev ? { ...prev, status: 'error' } : null);
      
      toast({
        title: "Upload Failed",
        description: error.message || "An error occurred while uploading your file.",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-primary/5 blur-3xl animate-glow-pulse"></div>
        <div className="absolute bottom-1/3 right-1/3 w-96 h-96 rounded-full bg-secondary/5 blur-3xl animate-glow-pulse delay-1000"></div>
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="hover-glow"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold font-space-grotesk gradient-text">Upload Research Paper</h1>
              <p className="text-muted-foreground mt-1">
                Upload your PDF to begin AI-powered analysis and summarization
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-2xl mx-auto space-y-8">
          {/* Upload Zone */}
          <Card className="knowledge-card">
            <CardHeader>
              <CardTitle className="font-space-grotesk flex items-center space-x-2">
                <Upload className="w-5 h-5" />
                <span>Upload PDF Document</span>
              </CardTitle>
              <CardDescription>
                Drag and drop your research paper or click to browse files
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!uploadedFile ? (
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-300 ${
                    isDragActive
                      ? 'border-primary glow-border bg-primary/5'
                      : 'border-muted hover:border-primary/50 hover:bg-muted/20'
                  }`}
                >
                  <input {...getInputProps()} />
                  <Upload className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  {isDragActive ? (
                    <p className="text-lg text-primary font-medium">Drop your PDF here...</p>
                  ) : (
                    <div>
                      <p className="text-lg font-medium mb-2">
                        Drop your PDF here, or click to select
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Maximum file size: 50MB • Only PDF files accepted
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-4 border border-border rounded-lg bg-card">
                    <FileText className="w-10 h-10 text-primary" />
                    <div className="flex-1">
                      <h3 className="font-medium">{uploadedFile.title}</h3>
                      <p className="text-sm text-muted-foreground">{uploadedFile.size}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {uploadedFile.status === 'ready' && (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      )}
                      {uploadedFile.status === 'uploading' && (
                        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                      )}
                      {uploadedFile.status === 'uploaded' && (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      )}
                      {uploadedFile.status === 'error' && (
                        <AlertCircle className="w-5 h-5 text-destructive" />
                      )}
                      {uploadedFile.status === 'ready' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={removeFile}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>

                  {uploadedFile.status === 'ready' && (
                    <div className="flex justify-center">
                      <Button
                        onClick={handleUpload}
                        disabled={uploading}
                        size="lg"
                        className="px-8 hover-glow"
                      >
                        {uploading ? 'Uploading...' : 'Process Paper'}
                      </Button>
                    </div>
                  )}

                  {uploadedFile.status === 'uploaded' && (
                    <div className="text-center">
                      <p className="text-green-500 font-medium">✓ Upload successful! Redirecting to processing...</p>
                    </div>
                  )}

                  {uploadedFile.status === 'error' && (
                    <div className="text-center space-y-2">
                      <p className="text-destructive font-medium">Upload failed. Please try again.</p>
                      <Button variant="outline" onClick={removeFile}>
                        Try Again
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Requirements */}
          <Card className="knowledge-card">
            <CardHeader>
              <CardTitle className="font-space-grotesk text-lg">Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>PDF format only</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Maximum file size: 50MB</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Text-based PDFs (not scanned images)</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Academic research papers recommended</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default UploadPage;
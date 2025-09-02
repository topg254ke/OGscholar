-- Create papers table for storing uploaded research papers
CREATE TABLE public.papers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  authors TEXT[],
  file_name TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  file_path TEXT NOT NULL,
  upload_status TEXT NOT NULL DEFAULT 'pending' CHECK (upload_status IN ('pending', 'processing', 'completed', 'failed')),
  processing_progress INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create summaries table for AI-generated summaries
CREATE TABLE public.summaries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  paper_id UUID NOT NULL REFERENCES public.papers(id) ON DELETE CASCADE,
  abstract_summary TEXT,
  detailed_summary TEXT,
  keywords TEXT[],
  citations TEXT[],
  key_points TEXT[],
  field_category TEXT,
  summary_type TEXT NOT NULL DEFAULT 'standard' CHECK (summary_type IN ('concise', 'standard', 'detailed')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create knowledge_capsules table for NFT metadata
CREATE TABLE public.knowledge_capsules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  paper_id UUID NOT NULL REFERENCES public.papers(id) ON DELETE CASCADE,
  summary_id UUID NOT NULL REFERENCES public.summaries(id) ON DELETE CASCADE,
  nft_token_id BIGINT,
  contract_address TEXT,
  transaction_hash TEXT,
  metadata_uri TEXT,
  mint_status TEXT NOT NULL DEFAULT 'pending' CHECK (mint_status IN ('pending', 'minting', 'minted', 'failed')),
  minted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create storage bucket for PDF files
INSERT INTO storage.buckets (id, name, public) 
VALUES ('papers', 'papers', false);

-- Enable RLS on all tables
ALTER TABLE public.papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_capsules ENABLE ROW LEVEL SECURITY;

-- RLS policies for papers table
CREATE POLICY "Users can view their own papers" 
ON public.papers FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own papers" 
ON public.papers FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own papers" 
ON public.papers FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own papers" 
ON public.papers FOR DELETE 
USING (auth.uid() = user_id);

-- RLS policies for summaries table
CREATE POLICY "Users can view summaries of their papers" 
ON public.summaries FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.papers WHERE papers.id = summaries.paper_id AND papers.user_id = auth.uid()));

CREATE POLICY "Users can insert summaries for their papers" 
ON public.summaries FOR INSERT 
WITH CHECK (EXISTS (SELECT 1 FROM public.papers WHERE papers.id = paper_id AND papers.user_id = auth.uid()));

CREATE POLICY "Users can update summaries of their papers" 
ON public.summaries FOR UPDATE 
USING (EXISTS (SELECT 1 FROM public.papers WHERE papers.id = summaries.paper_id AND papers.user_id = auth.uid()));

-- RLS policies for knowledge_capsules table  
CREATE POLICY "Users can view their knowledge capsules" 
ON public.knowledge_capsules FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.papers WHERE papers.id = knowledge_capsules.paper_id AND papers.user_id = auth.uid()));

CREATE POLICY "Users can insert their knowledge capsules" 
ON public.knowledge_capsules FOR INSERT 
WITH CHECK (EXISTS (SELECT 1 FROM public.papers WHERE papers.id = paper_id AND papers.user_id = auth.uid()));

CREATE POLICY "Users can update their knowledge capsules" 
ON public.knowledge_capsules FOR UPDATE 
USING (EXISTS (SELECT 1 FROM public.papers WHERE papers.id = knowledge_capsules.paper_id AND papers.user_id = auth.uid()));

-- Storage policies for papers bucket
CREATE POLICY "Users can view their own paper files" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'papers' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload their own paper files" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'papers' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own paper files" 
ON storage.objects FOR UPDATE 
USING (bucket_id = 'papers' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own paper files" 
ON storage.objects FOR DELETE 
USING (bucket_id = 'papers' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_papers_updated_at
  BEFORE UPDATE ON public.papers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_summaries_updated_at
  BEFORE UPDATE ON public.summaries
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_knowledge_capsules_updated_at
  BEFORE UPDATE ON public.knowledge_capsules
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
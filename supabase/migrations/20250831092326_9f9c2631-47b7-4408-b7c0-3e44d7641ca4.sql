-- Create 0G integration functions for storage and compute
CREATE OR REPLACE FUNCTION public.store_on_0g_storage(
  content_data jsonb,
  content_type text DEFAULT 'application/json'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- This function will be implemented to interface with 0G Storage
  -- For now, return a mock CID
  RETURN jsonb_build_object(
    'cid', 'bafybeihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku',
    'status', 'stored',
    'timestamp', extract(epoch from now())
  );
END;
$$;

-- Create 0G compute processing function
CREATE OR REPLACE FUNCTION public.process_with_0g_compute(
  text_content text,
  processing_type text DEFAULT 'summary'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- This function will be implemented to interface with 0G Compute
  -- For now, return a mock processing result
  RETURN jsonb_build_object(
    'job_id', gen_random_uuid(),
    'status', 'processing',
    'estimated_completion', extract(epoch from now() + interval '5 minutes')
  );
END;
$$;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_knowledge_capsules_paper_id ON knowledge_capsules(paper_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_capsules_mint_status ON knowledge_capsules(mint_status);
CREATE INDEX IF NOT EXISTS idx_summaries_paper_id ON summaries(paper_id);
CREATE INDEX IF NOT EXISTS idx_papers_user_id ON papers(user_id);
CREATE INDEX IF NOT EXISTS idx_papers_upload_status ON papers(upload_status);
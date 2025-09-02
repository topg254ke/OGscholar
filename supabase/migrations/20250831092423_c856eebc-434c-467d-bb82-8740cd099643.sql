-- Fix function search path security issues
CREATE OR REPLACE FUNCTION public.store_on_0g_storage(
  content_data jsonb,
  content_type text DEFAULT 'application/json'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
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

-- Create 0G compute processing function with fixed search path
CREATE OR REPLACE FUNCTION public.process_with_0g_compute(
  text_content text,
  processing_type text DEFAULT 'summary'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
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
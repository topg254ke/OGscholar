-- Create RLS policies for storage.objects to allow users to access their own files

-- Policy for users to view their own files
CREATE POLICY "Users can view their own papers" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'papers' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Policy for users to upload their own files
CREATE POLICY "Users can upload their own papers" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'papers' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Policy for users to update their own files
CREATE POLICY "Users can update their own papers" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'papers' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Policy for users to delete their own files
CREATE POLICY "Users can delete their own papers" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'papers' AND auth.uid()::text = (storage.foldername(name))[1]);
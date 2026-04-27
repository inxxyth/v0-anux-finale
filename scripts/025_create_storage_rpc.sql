-- 025_create_storage_rpc.sql
-- Create RPC function for setting up storage policies

CREATE OR REPLACE FUNCTION public.create_storage_policies(bucket_name TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  bucket_id UUID;
BEGIN
  -- Get bucket ID
  SELECT id INTO bucket_id
  FROM storage.buckets 
  WHERE name = bucket_name;

  IF bucket_id IS NULL THEN
    RAISE EXCEPTION 'Bucket % does not exist', bucket_name;
  END IF;

  -- Policy 1: Allow authenticated uploads (INSERT)
  INSERT INTO storage.policies (name, definition, bucket_id)
  VALUES (
    'Allow authenticated uploads',
    'true',
    bucket_id
  )
  ON CONFLICT DO NOTHING;

  -- Policy 2: Allow users to read files (SELECT)
  INSERT INTO storage.policies (name, definition, bucket_id)
  VALUES (
    'Allow users to read files',
    'true',
    bucket_id
  )
  ON CONFLICT DO NOTHING;

  -- Policy 3: Allow users to delete own files (DELETE)
  INSERT INTO storage.policies (name, definition, bucket_id)
  VALUES (
    'Allow users to delete own files',
    '(storage.foldername(name))[1] = auth.uid()::text',
    bucket_id
  )
  ON CONFLICT DO NOTHING;

END;
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION public.create_storage_policies(TEXT) TO authenticated;

-- Verify function exists
SELECT 
  'Function created' as status,
  proname as function_name
FROM pg_proc 
WHERE proname = 'create_storage_policies';

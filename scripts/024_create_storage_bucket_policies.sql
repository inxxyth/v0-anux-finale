-- 024_create_storage_bucket_policies.sql
-- Create storage bucket and policies for class attachments
-- Run this in Supabase SQL Editor after creating the bucket

-- Note: Buckets must be created via API or Dashboard, not SQL
-- This script creates the RLS policies for an existing bucket

-- First, ensure the bucket exists (create it via Dashboard first!)
-- Then run these policies:

-- Policy 1: Allow authenticated users to upload (INSERT)
INSERT INTO storage.policies (name, definition, bucket_id, allowed_mime_types)
SELECT 
  'Allow authenticated uploads',
  'true',
  id,
  ARRAY['image/*', 'application/pdf', 'text/plain']
FROM storage.buckets 
WHERE name = 'class-attachments'
ON CONFLICT DO NOTHING;

-- Policy 2: Allow users to read files (SELECT)
INSERT INTO storage.policies (name, definition, bucket_id)
SELECT 
  'Allow users to read files',
  'true',
  id
FROM storage.buckets 
WHERE name = 'class-attachments'
ON CONFLICT DO NOTHING;

-- Policy 3: Allow users to delete own files (DELETE)
INSERT INTO storage.policies (name, definition, bucket_id)
SELECT 
  'Allow users to delete own files',
  '(storage.foldername(name))[1] = auth.uid()::text',
  id
FROM storage.buckets 
WHERE name = 'class-attachments'
ON CONFLICT DO NOTHING;

-- Verify policies were created
SELECT 
  p.name as policy_name,
  b.name as bucket_name,
  p.definition
FROM storage.policies p
JOIN storage.buckets b ON p.bucket_id = b.id
WHERE b.name = 'class-attachments';

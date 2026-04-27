-- 023_create_storage_bucket.sql
-- Create storage bucket for class attachments

-- Note: This needs to be run via Supabase Dashboard or API
-- as storage buckets can't be created directly via SQL

-- The following is documentation for manual setup:

/*

1. Go to Supabase Dashboard > Storage
2. Click "New Bucket"
3. Name: "class-attachments"
4. Public bucket: YES (so files can be accessed via URL)
5. Click "Create Bucket"

6. After creating, set up RLS policies:

Policy 1: Allow authenticated users to upload
- Name: "Allow authenticated uploads"
- Allowed operation: INSERT
- Target: objects
- Role: authenticated
- Expression: true

Policy 2: Allow users to read their own files
- Name: "Allow users to read files"
- Allowed operation: SELECT
- Target: objects
- Role: authenticated
- Expression: true

Policy 3: Allow users to delete their own files
- Name: "Allow users to delete own files"
- Allowed operation: DELETE
- Target: objects
- Role: authenticated
- Expression: (storage.foldername(name))[1] = auth.uid()::text

Or use the Supabase Storage API:

```javascript
const { data: bucket, error } = await supabase
  .storage
  .createBucket('class-attachments', {
    public: true,
    allowedMimeTypes: ['image/*', 'application/pdf', 'text/plain'],
    fileSizeLimit: 10485760 // 10MB
  })
```

*/

-- Verify bucket exists (this will fail if bucket doesn't exist)
SELECT 
  'Storage bucket status' as check_type,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM storage.buckets WHERE name = 'class-attachments'
    ) THEN 'EXISTS'
    ELSE 'MISSING - needs to be created via Dashboard'
  END as status;

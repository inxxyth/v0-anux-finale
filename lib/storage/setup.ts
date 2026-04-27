'use server';

import { createClient } from '@/lib/supabase/server';

export async function setupStorageBucket() {
  const supabase = await createClient();

  try {
    // 1. Create bucket if it doesn't exist
    const { data: bucket, error: bucketError } = await supabase
      .storage
      .createBucket('class-attachments', {
        public: true,
        allowedMimeTypes: ['image/*', 'application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        fileSizeLimit: 10485760, // 10MB
      });

    if (bucketError) {
      // Bucket might already exist
      console.log('Bucket creation result:', bucketError.message);
    } else {
      console.log('Bucket created:', bucket);
    }

    // 2. Create RLS policies via SQL
    const { error: policyError } = await supabase.rpc('create_storage_policies', {
      bucket_name: 'class-attachments'
    });

    if (policyError) {
      console.log('Policy creation (may already exist):', policyError.message);
    }

    return { success: true, message: 'Storage setup complete' };
  } catch (error) {
    console.error('Storage setup error:', error);
    return { success: false, error };
  }
}

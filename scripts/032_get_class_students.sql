-- 032_get_class_students.sql
-- Create RPC function to get all students in a class (bypasses RLS)

-- ==========================================
-- Function to get all students in a class
-- ==========================================
CREATE OR REPLACE FUNCTION public.get_class_students(class_uuid UUID)
RETURNS TABLE (
  id UUID,
  student_id UUID,
  class_id UUID,
  is_active BOOLEAN,
  joined_at TIMESTAMP WITH TIME ZONE,
  profile_id UUID,
  student_full_name TEXT,
  student_email TEXT,
  student_avatar_url TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER  -- Run with owner privileges, bypassing RLS
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    sc.id,
    sc.student_id,
    sc.class_id,
    sc.is_active,
    sc.joined_at,
    p.id as profile_id,
    p.full_name as student_full_name,
    p.email as student_email,
    p.avatar_url as student_avatar_url
  FROM public.student_classes sc
  JOIN public.profiles p ON sc.student_id = p.id
  WHERE sc.class_id = class_uuid AND sc.is_active = true
  ORDER BY sc.joined_at DESC;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.get_class_students(UUID) TO authenticated;

-- Verify function created
SELECT 
  'Function created successfully' as status;

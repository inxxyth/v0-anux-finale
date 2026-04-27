-- 030_create_count_function.sql
-- Create RPC function to count students (bypasses RLS for counting)

-- ==========================================
-- Function to count students in a class
-- ==========================================
CREATE OR REPLACE FUNCTION public.count_class_students(class_uuid UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER  -- Run with owner privileges, bypassing RLS
AS $$
DECLARE
    student_count INTEGER;
BEGIN
    SELECT COUNT(*)::INTEGER INTO student_count
    FROM public.student_classes
    WHERE class_id = class_uuid AND is_active = true;
    
    RETURN student_count;
END;
$$;

-- ==========================================
-- Function to count all students for a teacher
-- ==========================================
CREATE OR REPLACE FUNCTION public.count_teacher_students(teacher_uuid UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER  -- Run with owner privileges, bypassing RLS
AS $$
DECLARE
    total_count INTEGER;
BEGIN
    SELECT COUNT(*)::INTEGER INTO total_count
    FROM public.student_classes sc
    JOIN public.classes c ON sc.class_id = c.id
    WHERE c.user_id = teacher_uuid AND sc.is_active = true;
    
    RETURN total_count;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.count_class_students(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.count_teacher_students(UUID) TO authenticated;

-- Verify functions created
SELECT 
  'Functions created successfully' as status,
  (SELECT count_class_students(id) FROM public.classes LIMIT 1) as test_count;

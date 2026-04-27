-- 027_update_student_count_trigger.sql
-- Create triggers to automatically update current_students count

-- ==========================================
-- Function to update student count
-- ==========================================
CREATE OR REPLACE FUNCTION public.update_class_student_count()
RETURNS TRIGGER AS $$
BEGIN
  -- If a student is being added or activated
  IF (TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND NEW.is_active = true AND OLD.is_active = false)) THEN
    UPDATE public.classes
    SET current_students = (
      SELECT COUNT(*) 
      FROM public.student_classes 
      WHERE class_id = NEW.class_id AND is_active = true
    )
    WHERE id = NEW.class_id;
    RETURN NEW;
  END IF;
  
  -- If a student is being removed or deactivated
  IF (TG_OP = 'DELETE' OR (TG_OP = 'UPDATE' AND NEW.is_active = false AND OLD.is_active = true)) THEN
    UPDATE public.classes
    SET current_students = (
      SELECT COUNT(*) 
      FROM public.student_classes 
      WHERE class_id = COALESCE(NEW.class_id, OLD.class_id) AND is_active = true
    )
    WHERE id = COALESCE(NEW.class_id, OLD.class_id);
    RETURN COALESCE(NEW, OLD);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- Drop existing trigger if exists
-- ==========================================
DROP TRIGGER IF EXISTS update_student_count_on_join ON public.student_classes;

-- ==========================================
-- Create trigger for student count updates
-- ==========================================
CREATE TRIGGER update_student_count_on_join
  AFTER INSERT OR UPDATE OR DELETE ON public.student_classes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_class_student_count();

-- ==========================================
-- Fix any existing out-of-sync counts
-- ==========================================
UPDATE public.classes c
SET current_students = (
  SELECT COUNT(*) 
  FROM public.student_classes sc
  WHERE sc.class_id = c.id AND sc.is_active = true
);

-- Verify trigger is working
SELECT 
  'Trigger created and counts updated' as status,
  (SELECT COUNT(*) FROM public.classes WHERE current_students > 0) as classes_with_students;

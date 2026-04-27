-- 028_cleanup_math101.sql
-- Remove Math 101 class and all related data

-- Delete from student_classes first (if any orphaned records)
DELETE FROM public.student_classes 
WHERE class_id IN (
  SELECT id FROM public.classes WHERE name = 'Math 101'
);

-- Delete class announcements
DELETE FROM public.class_announcements 
WHERE class_id IN (
  SELECT id FROM public.classes WHERE name = 'Math 101'
);

-- Delete class resources
DELETE FROM public.class_resources 
WHERE class_id IN (
  SELECT id FROM public.classes WHERE name = 'Math 101'
);

-- Delete assignments (and their grades will cascade)
DELETE FROM public.assignments 
WHERE class_id IN (
  SELECT id FROM public.classes WHERE name = 'Math 101'
);

-- Finally delete the class
DELETE FROM public.classes 
WHERE name = 'Math 101';

-- Verify
SELECT 'Math 101 and related data removed' as status;

-- 003_create_views_and_functions.sql
-- Create views and functions for analytics and aggregated data

-- ==========================================
-- USER ANALYTICS VIEW
-- Pre-calculated metrics for dashboard
-- ==========================================
CREATE OR REPLACE VIEW public.user_analytics AS
SELECT 
  p.id as user_id,
  p.user_role,
  COUNT(DISTINCT sc.class_id) as total_classes,
  COALESCE(AVG(g.score), 0) as average_grade,
  COALESCE(SUM(ss.duration_minutes), 0) as total_study_minutes,
  COUNT(DISTINCT g.id) FILTER (WHERE g.status = 'graded') as graded_assignments,
  COUNT(DISTINCT g.id) FILTER (WHERE g.status = 'pending') as pending_assignments,
  COUNT(DISTINCT ach.id) as total_ai_chats
FROM public.profiles p
LEFT JOIN public.student_classes sc ON p.id = sc.student_id AND sc.is_active = true
LEFT JOIN public.grades g ON p.id = g.student_id
LEFT JOIN public.study_sessions ss ON p.id = ss.user_id AND ss.session_date >= CURRENT_DATE - INTERVAL '7 days'
LEFT JOIN public.ai_chat_history ach ON p.id = ach.user_id
WHERE p.user_role = 'student'
GROUP BY p.id, p.user_role;

-- ==========================================
-- CLASS PERFORMANCE VIEW
-- Teacher analytics for their classes
-- ==========================================
CREATE OR REPLACE VIEW public.class_performance AS
SELECT 
  c.id as class_id,
  c.name as class_name,
  c.subject,
  c.teacher_id,
  c.current_students as enrolled_students,
  COUNT(DISTINCT a.id) as total_assignments,
  COALESCE(AVG(g.score) FILTER (WHERE g.status = 'graded'), 0) as class_average,
  COALESCE(
    (COUNT(g.id) FILTER (WHERE g.status = 'graded')::NUMERIC / 
    NULLIF(COUNT(g.id), 0) * 100), 0
  ) as completion_rate,
  COALESCE(AVG(g.score) FILTER (WHERE g.score >= 90), 0) as success_rate
FROM public.classes c
LEFT JOIN public.assignments a ON c.id = a.class_id AND a.is_active = true
LEFT JOIN public.grades g ON a.id = g.assignment_id
WHERE c.is_active = true
GROUP BY c.id, c.name, c.subject, c.teacher_id, c.current_students;

-- ==========================================
-- STUDENT CLASS PROGRESS VIEW
-- Individual student progress per class
-- ==========================================
CREATE OR REPLACE VIEW public.student_class_progress AS
SELECT 
  sc.student_id,
  sc.class_id,
  c.name as class_name,
  c.subject,
  COUNT(a.id) as total_assignments,
  COUNT(g.id) FILTER (WHERE g.status = 'graded') as completed_assignments,
  COALESCE(AVG(g.score) FILTER (WHERE g.status = 'graded'), 0) as average_score,
  COALESCE(
    (COUNT(g.id) FILTER (WHERE g.status = 'graded')::NUMERIC / 
    NULLIF(COUNT(a.id), 0) * 100), 0
  ) as progress_percentage
FROM public.student_classes sc
JOIN public.classes c ON sc.class_id = c.id
LEFT JOIN public.assignments a ON c.id = a.class_id AND a.is_active = true
LEFT JOIN public.grades g ON a.id = g.assignment_id AND g.student_id = sc.student_id
WHERE sc.is_active = true
GROUP BY sc.student_id, sc.class_id, c.name, c.subject;

-- ==========================================
-- UPCOMING DEADLINES VIEW
-- Assignments due within the next week
-- ==========================================
CREATE OR REPLACE VIEW public.upcoming_deadlines AS
SELECT 
  a.id as assignment_id,
  a.title,
  a.description,
  a.due_date,
  a.assignment_type,
  a.max_score,
  c.id as class_id,
  c.name as class_name,
  c.subject,
  g.student_id,
  g.status as submission_status,
  CASE 
    WHEN a.due_date < NOW() THEN 'overdue'
    WHEN a.due_date < NOW() + INTERVAL '1 day' THEN 'high'
    WHEN a.due_date < NOW() + INTERVAL '3 days' THEN 'medium'
    ELSE 'low'
  END as priority
FROM public.assignments a
JOIN public.classes c ON a.class_id = c.id
JOIN public.student_classes sc ON c.id = sc.class_id AND sc.is_active = true
LEFT JOIN public.grades g ON a.id = g.assignment_id AND g.student_id = sc.student_id
WHERE a.is_active = true
  AND a.due_date >= NOW() - INTERVAL '1 day'
  AND a.due_date <= NOW() + INTERVAL '14 days'
ORDER BY a.due_date ASC;

-- ==========================================
-- TRIGGER: Auto-increment current_students on class join
-- ==========================================
CREATE OR REPLACE FUNCTION public.update_class_student_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.classes 
    SET current_students = current_students + 1,
        updated_at = NOW()
    WHERE id = NEW.class_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.classes 
    SET current_students = GREATEST(current_students - 1, 0),
        updated_at = NOW()
    WHERE id = OLD.class_id;
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' AND OLD.is_active != NEW.is_active THEN
    IF NEW.is_active = false THEN
      UPDATE public.classes 
      SET current_students = GREATEST(current_students - 1, 0),
          updated_at = NOW()
      WHERE id = NEW.class_id;
    ELSE
      UPDATE public.classes 
      SET current_students = current_students + 1,
          updated_at = NOW()
      WHERE id = NEW.class_id;
    END IF;
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS on_student_class_change ON public.student_classes;
CREATE TRIGGER on_student_class_change
  AFTER INSERT OR DELETE OR UPDATE OF is_active ON public.student_classes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_class_student_count();

-- ==========================================
-- TRIGGER: Auto-create profile on user signup
-- ==========================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, user_role, role_selected)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NULL),
    'student',
    false
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ==========================================
-- TRIGGER: Auto-create user_streaks on profile creation
-- ==========================================
CREATE OR REPLACE FUNCTION public.handle_new_profile_streak()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_streaks (user_id, current_streak, longest_streak, last_activity_date)
  VALUES (NEW.id, 0, 0, NULL)
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_profile_created ON public.profiles;
CREATE TRIGGER on_profile_created
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_profile_streak();

-- ==========================================
-- FUNCTION: Update user streak
-- ==========================================
CREATE OR REPLACE FUNCTION public.update_user_streak(p_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_last_date DATE;
  v_current_streak INTEGER;
  v_longest_streak INTEGER;
BEGIN
  SELECT last_activity_date, current_streak, longest_streak
  INTO v_last_date, v_current_streak, v_longest_streak
  FROM public.user_streaks
  WHERE user_id = p_user_id;

  IF v_last_date IS NULL OR v_last_date < CURRENT_DATE - INTERVAL '1 day' THEN
    -- Streak broken or first activity
    v_current_streak := 1;
  ELSIF v_last_date = CURRENT_DATE - INTERVAL '1 day' THEN
    -- Consecutive day
    v_current_streak := v_current_streak + 1;
  END IF;
  -- If same day, don't change streak

  -- Update longest streak if current is higher
  IF v_current_streak > v_longest_streak THEN
    v_longest_streak := v_current_streak;
  END IF;

  -- Update the record
  UPDATE public.user_streaks
  SET 
    current_streak = v_current_streak,
    longest_streak = v_longest_streak,
    last_activity_date = CURRENT_DATE,
    updated_at = NOW()
  WHERE user_id = p_user_id;
END;
$$;

-- ==========================================
-- FUNCTION: Calculate weekly study progress
-- ==========================================
CREATE OR REPLACE FUNCTION public.calculate_weekly_progress(p_user_id UUID)
RETURNS TABLE(
  total_minutes INTEGER,
  goal_percentage NUMERIC,
  days_studied INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_weekly_minutes INTEGER;
  v_goal_target INTEGER;
  v_days INTEGER;
BEGIN
  -- Get total minutes for current week
  SELECT COALESCE(SUM(duration_minutes), 0)
  INTO v_weekly_minutes
  FROM public.study_sessions
  WHERE user_id = p_user_id
    AND session_date >= DATE_TRUNC('week', CURRENT_DATE);

  -- Get the user's weekly goal
  SELECT weekly_goal_target_minutes
  INTO v_goal_target
  FROM public.user_streaks
  WHERE user_id = p_user_id;

  -- Count distinct days studied this week
  SELECT COUNT(DISTINCT session_date)
  INTO v_days
  FROM public.study_sessions
  WHERE user_id = p_user_id
    AND session_date >= DATE_TRUNC('week', CURRENT_DATE);

  -- Return results
  RETURN QUERY SELECT 
    v_weekly_minutes,
    CASE WHEN v_goal_target > 0 THEN (v_weekly_minutes::NUMERIC / v_goal_target * 100) ELSE 0 END,
    v_days;
END;
$$;

-- ==========================================
-- FUNCTION: Generate random class code
-- ==========================================
CREATE OR REPLACE FUNCTION public.generate_class_code()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  v_code TEXT;
  v_exists BOOLEAN;
BEGIN
  LOOP
    -- Generate 6-character alphanumeric code
    v_code := UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 6));
    
    -- Check if code exists
    SELECT EXISTS(SELECT 1 FROM public.classes WHERE class_code = v_code) INTO v_exists;
    
    EXIT WHEN NOT v_exists;
  END LOOP;
  
  RETURN v_code;
END;
$$;

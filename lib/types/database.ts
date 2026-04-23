// Database types for ANUX learning platform

export interface Profile {
  id: string
  email: string | null
  full_name: string | null
  user_role: 'student' | 'teacher'
  role_selected: boolean
  onboarding_completed: boolean
  subscription_plan: string
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Class {
  id: string
  name: string
  subject: string
  description: string | null
  teacher_id: string
  class_code: string
  is_active: boolean
  current_students: number
  max_students: number
  schedule: ClassSchedule | null
  created_at: string
  updated_at: string
  // Joined fields
  teacher?: Profile
}

export interface ClassSchedule {
  days?: string[]
  time?: string
  duration?: number
}

export interface StudentClass {
  id: string
  student_id: string
  class_id: string
  joined_at: string
  is_active: boolean
  // Joined fields
  class?: Class
  student?: Profile
}

export interface Assignment {
  id: string
  class_id: string
  title: string
  description: string | null
  due_date: string
  max_score: number
  assignment_type: 'homework' | 'quiz' | 'test' | 'project' | 'lab'
  is_active: boolean
  created_at: string
  updated_at: string
  // Joined fields
  class?: Class
  grades?: Grade[]
}

export interface Grade {
  id: string
  assignment_id: string
  student_id: string
  score: number | null
  feedback: string | null
  status: 'pending' | 'graded' | 'missing' | 'late'
  submitted_at: string | null
  graded_at: string | null
  created_at: string
  updated_at: string
  // Joined fields
  assignment?: Assignment
  student?: Profile
}

export interface StudySession {
  id: string
  user_id: string
  class_id: string | null
  subject: string | null
  duration_minutes: number
  session_date: string
  notes: string | null
  created_at: string
  // Joined fields
  class?: Class
}

export interface AIChatHistory {
  id: string
  user_id: string
  session_id: string
  message_count: number
  topics: string[] | null
  last_active: string
  created_at: string
}

export interface ActivityLog {
  id: string
  user_id: string
  action_type: string
  title: string
  description: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

export interface Note {
  id: string
  user_id: string
  class_id: string | null
  title: string
  content: string | null
  is_favorite: boolean
  created_at: string
  updated_at: string
  // Joined fields
  class?: Class
}

export interface UserStreak {
  id: string
  user_id: string
  current_streak: number
  longest_streak: number
  last_activity_date: string | null
  weekly_goal_percentage: number
  weekly_goal_target_minutes: number
  current_week_minutes: number
  updated_at: string
}

// Dashboard stat types
export interface StudentDashboardStats {
  total_classes: number
  upcoming_assignments: number
  average_grade: number
  study_hours_this_week: number
  current_streak: number
}

export interface TeacherDashboardStats {
  total_classes: number
  total_students: number
  pending_grades: number
  active_assignments: number
}

// Analytics types
export interface WeeklyStudyData {
  date: string
  minutes: number
}

export interface GradeDistribution {
  A: number
  B: number
  C: number
  D: number
  F: number
}

export interface SubjectPerformance {
  subject: string
  average_grade: number
  total_assignments: number
}

// Form types
export interface CreateClassInput {
  name: string
  subject: string
  description?: string
  max_students?: number
  schedule?: ClassSchedule
}

export interface CreateAssignmentInput {
  class_id: string
  title: string
  description?: string
  due_date: string
  max_score?: number
  assignment_type?: Assignment['assignment_type']
}

export interface SubmitGradeInput {
  assignment_id: string
  score: number
  feedback?: string
}

export interface CreateStudySessionInput {
  class_id?: string
  subject?: string
  duration_minutes: number
  session_date?: string
  notes?: string
}

export interface CreateNoteInput {
  class_id?: string
  title: string
  content?: string
}

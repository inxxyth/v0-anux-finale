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
  online_status?: 'online' | 'offline' | 'away' | null
  last_seen?: string | null
  created_at: string
  updated_at: string
  onboarding_metadata?: OnboardingMetadata | null
}

export interface OnboardingMetadata {
  // Student fields
  curriculum?: string
  grade?: string
  learning_styles?: string[]
  focus_span?: number
  study_style?: number
  challenge_pref?: number
  fav_subjects?: string[]
  weak_subjects?: string[]
  google_classroom_sync?: boolean
  ai_guardrail_mode?: 'direct' | 'hints'
  // Profile settings
  bio?: string
  location?: string
  website?: string
  syllabus_uploaded?: boolean
  // Teacher fields
  institution?: string
  subjects_taught?: string[]
  grades_taught?: string[]
  teaching_experience?: number
  teaching_style?: string
  // Common
  completed_at?: string
}

export interface Class {
  id: string
  name: string
  subject: string
  description: string | null
  user_id: string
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
  enrolled_classes: number
  completed_assignments: number
  pending_assignments: number
  average_score: number
  study_streak: number
  weekly_goal_percentage: number
}

export interface TeacherDashboardStats {
  active_classes: number
  total_students: number
  pending_assignments: number
  average_score: number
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
  description: string
  due_date: string
  max_score: number
  assignment_type?: 'homework' | 'quiz' | 'test' | 'project' | 'lab'
  allow_late_submission?: boolean
  files?: File[]
}

export interface SubmitGradeInput {
  assignment_id: string
  score: number
  feedback?: string
}

export interface AssignmentSubmission {
  id: string
  assignment_id: string
  student_id: string
  content: string | null
  files?: {
    id: string
    file_name: string
    file_url: string
  }[]
  submitted_at: string
  score: number | null
  feedback: string | null
  status: 'pending' | 'graded'
  student?: Profile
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

// ============================================
// CLASS CONTENT TYPES
// ============================================

export interface ClassAnnouncement {
  id: string
  class_id: string
  author_id: string
  title: string | null
  content: string
  is_pinned: boolean
  is_ai_generated: boolean
  created_at: string
  updated_at: string
  // Joined fields
  author?: Profile
  comments?: Comment[]
}

export interface ClassResource {
  id: string
  class_id: string
  uploaded_by: string
  title: string
  file_url: string | null
  file_type: 'pdf' | 'slide' | 'doc' | 'link' | 'video' | 'image' | 'other'
  description: string | null
  is_ai_summarized: boolean
  ai_summary: string | null
  created_at: string
  updated_at: string
  // Joined fields
  uploader?: Profile
}

export interface CreateAnnouncementInput {
  classId: string
  content: string
  files?: File[]
  isPinned?: boolean
}

export interface CreateResourceInput {
  class_id: string
  title: string
  file_url?: string
  file_type?: 'pdf' | 'slide' | 'doc' | 'link' | 'video' | 'image' | 'other'
  description?: string
}

// ==========================================
// COMMENTS
// ==========================================

export interface Comment {
  id: string
  announcement_id: string
  author_id: string
  content: string
  created_at: string
  updated_at: string
  // Joined fields
  author?: {
    id: string
    full_name: string | null
    avatar_url: string | null
  }
}

export interface CreateCommentInput {
  announcementId: string
  content: string
}

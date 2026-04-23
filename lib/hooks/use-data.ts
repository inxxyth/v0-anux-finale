"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { createClient } from "@/lib/supabase/client"
import type {
  Profile,
  Class,
  StudentClass,
  Assignment,
  Grade,
  StudySession,
  ActivityLog,
  Note,
  UserStreak,
  StudentDashboardStats,
  TeacherDashboardStats,
  WeeklyStudyData,
  GradeDistribution,
  SubjectPerformance,
  CreateClassInput,
  CreateAssignmentInput,
  SubmitGradeInput,
  CreateStudySessionInput,
  CreateNoteInput,
} from "@/lib/types/database"

// ============================================
// PROFILE HOOKS
// ============================================

export function useProfile() {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single()
      
      if (error) throw error
      return data as Profile
    },
  })
}

export function useUpdateProfile() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (updates: Partial<Profile>) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", user.id)
        .select()
        .single()
      
      if (error) throw error
      return data as Profile
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] })
    },
  })
}

// ============================================
// DASHBOARD STATS HOOKS
// ============================================

export function useStudentDashboardStats() {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["dashboard-stats", "student"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase.rpc("get_student_dashboard_stats", {
        p_user_id: user.id,
      })
      
      if (error) throw error
      return data as StudentDashboardStats
    },
  })
}

export function useTeacherDashboardStats() {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["dashboard-stats", "teacher"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase.rpc("get_teacher_dashboard_stats", {
        p_user_id: user.id,
      })
      
      if (error) throw error
      return data as TeacherDashboardStats
    },
  })
}

// ============================================
// CLASSES HOOKS
// ============================================

export function useClasses() {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["classes"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      // Get user profile to check role
      const { data: profile } = await supabase
        .from("profiles")
        .select("user_role")
        .eq("id", user.id)
        .single()
      
      if (profile?.user_role === "teacher") {
        // Teachers see their own classes
        const { data, error } = await supabase
          .from("classes")
          .select("*")
          .eq("teacher_id", user.id)
          .eq("is_active", true)
          .order("created_at", { ascending: false })
        
        if (error) throw error
        return data as Class[]
      } else {
        // Students see enrolled classes
        const { data, error } = await supabase
          .from("student_classes")
          .select(`
            *,
            class:classes(*)
          `)
          .eq("student_id", user.id)
          .eq("is_active", true)
        
        if (error) throw error
        return (data as StudentClass[]).map(sc => sc.class) as Class[]
      }
    },
  })
}

export function useClass(classId: string) {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["class", classId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("classes")
        .select(`
          *,
          teacher:profiles!classes_teacher_id_fkey(id, full_name, email)
        `)
        .eq("id", classId)
        .single()
      
      if (error) throw error
      return data as Class
    },
    enabled: !!classId,
  })
}

export function useCreateClass() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (input: CreateClassInput) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      // Generate class code
      const { data: classCode } = await supabase.rpc("generate_class_code")
      
      const { data, error } = await supabase
        .from("classes")
        .insert({
          ...input,
          teacher_id: user.id,
          class_code: classCode,
        })
        .select()
        .single()
      
      if (error) throw error
      return data as Class
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] })
    },
  })
}

export function useJoinClass() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (classCode: string) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      // Find class by code
      const { data: classData, error: classError } = await supabase
        .from("classes")
        .select("id")
        .eq("class_code", classCode.toUpperCase())
        .eq("is_active", true)
        .single()
      
      if (classError) throw new Error("Class not found")
      
      // Join class
      const { data, error } = await supabase
        .from("student_classes")
        .insert({
          student_id: user.id,
          class_id: classData.id,
        })
        .select()
        .single()
      
      if (error) throw error
      return data as StudentClass
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] })
    },
  })
}

export function useClassStudents(classId: string) {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["class-students", classId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("student_classes")
        .select(`
          *,
          student:profiles!student_classes_student_id_fkey(id, full_name, email, avatar_url)
        `)
        .eq("class_id", classId)
        .eq("is_active", true)
      
      if (error) throw error
      return data as StudentClass[]
    },
    enabled: !!classId,
  })
}

// ============================================
// ASSIGNMENTS HOOKS
// ============================================

export function useAssignments(classId?: string) {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["assignments", classId],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      let query = supabase
        .from("assignments")
        .select(`
          *,
          class:classes(id, name, subject)
        `)
        .eq("is_active", true)
        .order("due_date", { ascending: true })
      
      if (classId) {
        query = query.eq("class_id", classId)
      }
      
      const { data, error } = await query
      
      if (error) throw error
      return data as Assignment[]
    },
  })
}

export function useUpcomingAssignments(limit = 5) {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["assignments", "upcoming", limit],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      // Get enrolled class IDs for students
      const { data: enrollments } = await supabase
        .from("student_classes")
        .select("class_id")
        .eq("student_id", user.id)
        .eq("is_active", true)
      
      const classIds = enrollments?.map(e => e.class_id) || []
      
      if (classIds.length === 0) return []
      
      const { data, error } = await supabase
        .from("assignments")
        .select(`
          *,
          class:classes(id, name, subject)
        `)
        .in("class_id", classIds)
        .eq("is_active", true)
        .gte("due_date", new Date().toISOString())
        .order("due_date", { ascending: true })
        .limit(limit)
      
      if (error) throw error
      return data as Assignment[]
    },
  })
}

export function useCreateAssignment() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (input: CreateAssignmentInput) => {
      const { data, error } = await supabase
        .from("assignments")
        .insert(input)
        .select()
        .single()
      
      if (error) throw error
      return data as Assignment
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["assignments"] })
      queryClient.invalidateQueries({ queryKey: ["assignments", data.class_id] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] })
    },
  })
}

// ============================================
// GRADES HOOKS
// ============================================

export function useGrades(classId?: string) {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["grades", classId],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      let query = supabase
        .from("grades")
        .select(`
          *,
          assignment:assignments(
            id, title, due_date, max_score, assignment_type,
            class:classes(id, name, subject)
          )
        `)
        .eq("student_id", user.id)
        .order("created_at", { ascending: false })
      
      if (classId) {
        // Filter by class via assignment
        const { data: assignments } = await supabase
          .from("assignments")
          .select("id")
          .eq("class_id", classId)
        
        const assignmentIds = assignments?.map(a => a.id) || []
        if (assignmentIds.length > 0) {
          query = query.in("assignment_id", assignmentIds)
        }
      }
      
      const { data, error } = await query
      
      if (error) throw error
      return data as Grade[]
    },
  })
}

export function useSubmitGrade() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (input: SubmitGradeInput & { student_id: string }) => {
      const { data, error } = await supabase
        .from("grades")
        .upsert({
          assignment_id: input.assignment_id,
          student_id: input.student_id,
          score: input.score,
          feedback: input.feedback,
          status: "graded",
          graded_at: new Date().toISOString(),
        })
        .select()
        .single()
      
      if (error) throw error
      return data as Grade
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["grades"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] })
    },
  })
}

// ============================================
// STUDY SESSION HOOKS
// ============================================

export function useStudySessions() {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["study-sessions"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase
        .from("study_sessions")
        .select(`
          *,
          class:classes(id, name, subject)
        `)
        .eq("user_id", user.id)
        .order("session_date", { ascending: false })
        .limit(50)
      
      if (error) throw error
      return data as StudySession[]
    },
  })
}

export function useCreateStudySession() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (input: CreateStudySessionInput) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase
        .from("study_sessions")
        .insert({
          ...input,
          user_id: user.id,
          session_date: input.session_date || new Date().toISOString().split("T")[0],
        })
        .select()
        .single()
      
      if (error) throw error
      return data as StudySession
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study-sessions"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] })
      queryClient.invalidateQueries({ queryKey: ["analytics"] })
    },
  })
}

// ============================================
// ACTIVITY LOG HOOKS
// ============================================

export function useActivityLog(limit = 10) {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["activity-log", limit],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase
        .from("activity_log")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(limit)
      
      if (error) throw error
      return data as ActivityLog[]
    },
  })
}

export function useLogActivity() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (activity: Omit<ActivityLog, "id" | "user_id" | "created_at">) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase
        .from("activity_log")
        .insert({
          ...activity,
          user_id: user.id,
        })
        .select()
        .single()
      
      if (error) throw error
      return data as ActivityLog
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activity-log"] })
    },
  })
}

// ============================================
// NOTES HOOKS
// ============================================

export function useNotes() {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["notes"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase
        .from("notes")
        .select(`
          *,
          class:classes(id, name, subject)
        `)
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
      
      if (error) throw error
      return data as Note[]
    },
  })
}

export function useCreateNote() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (input: CreateNoteInput) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase
        .from("notes")
        .insert({
          ...input,
          user_id: user.id,
        })
        .select()
        .single()
      
      if (error) throw error
      return data as Note
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] })
    },
  })
}

// ============================================
// USER STREAKS HOOKS
// ============================================

export function useUserStreak() {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["user-streak"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase
        .from("user_streaks")
        .select("*")
        .eq("user_id", user.id)
        .single()
      
      if (error && error.code !== "PGRST116") throw error
      return data as UserStreak | null
    },
  })
}

// ============================================
// ANALYTICS HOOKS
// ============================================

export function useWeeklyStudyData() {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["analytics", "weekly-study"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase.rpc("get_weekly_study_data", {
        p_user_id: user.id,
      })
      
      if (error) throw error
      return (data || []) as WeeklyStudyData[]
    },
  })
}

export function useGradeDistribution() {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["analytics", "grade-distribution"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase.rpc("get_grade_distribution", {
        p_user_id: user.id,
      })
      
      if (error) throw error
      return (data || { A: 0, B: 0, C: 0, D: 0, F: 0 }) as GradeDistribution
    },
  })
}

export function useSubjectPerformance() {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["analytics", "subject-performance"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase.rpc("get_subject_performance", {
        p_user_id: user.id,
      })
      
      if (error) throw error
      return (data || []) as SubjectPerformance[]
    },
  })
}

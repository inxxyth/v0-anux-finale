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
  ClassAnnouncement,
  ClassResource,
  CreateAnnouncementInput,
  CreateResourceInput,
  Comment,
  CreateCommentInput,
  AssignmentSubmission,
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
    staleTime: 5 * 60 * 1000, // 5 minutes - profile doesn't change often
    gcTime: 10 * 60 * 1000, // 10 minutes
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
    staleTime: 30 * 1000, // 30 seconds - stats don't change that often
    gcTime: 5 * 60 * 1000,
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
    staleTime: 30 * 1000, // 30 seconds - stats don't change that often
    gcTime: 5 * 60 * 1000,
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
          .eq("user_id", user.id)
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
    staleTime: 60 * 1000, // 1 minute - classes don't change that often
    gcTime: 5 * 60 * 1000,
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
          teacher:profiles!classes_user_id_fkey(id, full_name, email, avatar_url, user_role)
        `)
        .eq("id", classId)
        .single()
      
      if (error) throw error
      return data as Class
    },
    enabled: !!classId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000,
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
          user_id: user.id,
          class_code: classCode,
        })
        .select()
        .single()
      
      if (error) throw error
      return data as Class
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats", "teacher"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats", "student"] })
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
      queryClient.invalidateQueries({ queryKey: ["class"] })
      queryClient.invalidateQueries({ queryKey: ["class-students"] })
      queryClient.invalidateQueries({ queryKey: ["class-student-count"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats", "teacher"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats", "student"] })
      queryClient.invalidateQueries({ queryKey: ["sync-dashboard-stats"] })
    },
  })
}

export function useClassStudents(classId: string) {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["class-students", classId],
    queryFn: async () => {
      // Try RPC function first (bypasses RLS)
      const { data: rpcData, error: rpcError } = await supabase.rpc("get_class_students", {
        class_uuid: classId
      })
      
      if (!rpcError && rpcData) {
        // Transform RPC data to match StudentClass format
        return rpcData.map((row: any) => ({
          id: row.id,
          student_id: row.student_id,
          class_id: row.class_id,
          is_active: row.is_active,
          joined_at: row.joined_at,
          student: {
            id: row.profile_id,
            full_name: row.student_full_name,
            email: row.student_email,
            avatar_url: row.student_avatar_url
          }
        })) as StudentClass[]
      }
      
      // Fallback to direct query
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
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 5 * 60 * 1000,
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
    staleTime: 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000,
  })
}

export function useCreateAssignment() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (input: CreateAssignmentInput) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      // 1. Create assignment
      const { data: assignment, error: assignmentError } = await supabase
        .from("assignments")
        .insert({
          class_id: input.class_id,
          title: input.title,
          description: input.description,
          due_date: input.due_date,
          max_score: input.max_score,
          assignment_type: input.assignment_type || 'homework',
        })
        .select()
        .single()
      
      if (assignmentError) throw assignmentError
      
      // 2. Upload attachments if any
      if (input.files && input.files.length > 0) {
        for (const file of input.files) {
          const fileExt = file.name.split('.').pop()
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
          const filePath = `assignments/${assignment.id}/${fileName}`
          
          // Upload to storage
          const { error: uploadError } = await supabase.storage
            .from('class-attachments')
            .upload(filePath, file)
          
          if (uploadError) {
            console.error('File upload error:', uploadError)
            continue
          }
          
          // Get public URL
          const { data: { publicUrl } } = supabase.storage
            .from('class-attachments')
            .getPublicUrl(filePath)
          
          // Create attachment record
          await supabase.from('attachments').insert({
            entity_type: 'assignment',
            entity_id: assignment.id,
            file_name: file.name,
            file_url: publicUrl,
            file_type: file.type,
            file_size: file.size,
            uploaded_by: user.id,
          })
        }
      }
      
      return assignment as Assignment
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["assignments"] })
      queryClient.invalidateQueries({ queryKey: ["assignments", data.class_id] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] })
    },
  })
}

// ============================================
// SINGLE ASSIGNMENT HOOKS
// ============================================

export function useAssignment(assignmentId: string) {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["assignment", assignmentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assignments")
        .select(`
          *,
          class:classes(id, name, subject),
          attachments:attachments(*)
        `)
        .eq("id", assignmentId)
        .single()
      
      if (error) throw error
      return data as Assignment
    },
    enabled: !!assignmentId,
  })
}

export function useAssignmentSubmissions(assignmentId: string) {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["assignment-submissions", assignmentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assignment_submissions")
        .select(`
          *,
          student:profiles(id, full_name, email, avatar_url),
          files:submission_files(*)
        `)
        .eq("assignment_id", assignmentId)
        .order("submitted_at", { ascending: false })
      
      if (error) throw error
      return data as AssignmentSubmission[]
    },
    enabled: !!assignmentId,
  })
}

export function useMySubmission(assignmentId: string, studentId: string) {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["my-submission", assignmentId, studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assignment_submissions")
        .select(`
          *,
          files:submission_files(*)
        `)
        .eq("assignment_id", assignmentId)
        .eq("student_id", studentId)
        .maybeSingle()
      
      if (error) throw error
      return data as AssignmentSubmission | null
    },
    enabled: !!assignmentId && !!studentId,
  })
}

export function useCreateSubmission() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (input: {
      assignmentId: string
      content: string
      files: File[]
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      // 1. Create submission
      const { data: submission, error: submissionError } = await supabase
        .from("assignment_submissions")
        .insert({
          assignment_id: input.assignmentId,
          student_id: user.id,
          content: input.content,
          submitted_at: new Date().toISOString(),
          status: "pending",
        })
        .select()
        .single()
      
      if (submissionError) throw submissionError
      
      // 2. Upload files if any
      if (input.files && input.files.length > 0) {
        for (const file of input.files) {
          const fileExt = file.name.split('.').pop()
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
          const filePath = `submissions/${submission.id}/${fileName}`
          
          // Upload to storage
          const { error: uploadError } = await supabase.storage
            .from('class-attachments')
            .upload(filePath, file)
          
          if (uploadError) {
            console.error('File upload error:', uploadError)
            continue
          }
          
          // Get public URL
          const { data: { publicUrl } } = supabase.storage
            .from('class-attachments')
            .getPublicUrl(filePath)
          
          // Create file record
          await supabase.from('submission_files').insert({
            submission_id: submission.id,
            file_name: file.name,
            file_url: publicUrl,
            file_type: file.type,
            file_size: file.size,
          })
        }
      }
      
      return submission as AssignmentSubmission
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["assignment-submissions", data.assignment_id] })
      queryClient.invalidateQueries({ queryKey: ["my-submission", data.assignment_id, data.student_id] })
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
    staleTime: 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000,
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
    staleTime: 5 * 60 * 1000, // 5 minutes - streaks don't change often
    gcTime: 10 * 60 * 1000,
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

// ============================================
// CLASS CONTENT HOOKS
// ============================================

export function useClassAnnouncements(classId: string) {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["class-announcements", classId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("class_announcements")
        .select(`
          *,
          author:profiles(id, full_name, email, avatar_url),
          comments:announcement_comments(
            id,
            content,
            author_id,
            created_at,
            updated_at,
            author:profiles(id, full_name, avatar_url)
          )
        `)
        .eq("class_id", classId)
        .order("is_pinned", { ascending: false })
        .order("created_at", { ascending: false })
      
      if (error) throw error
      return (data || []) as ClassAnnouncement[]
    },
    enabled: !!classId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (was cacheTime in v4)
  })
}

export function useClassResources(classId: string) {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["class-resources", classId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("class_resources")
        .select(`
          *,
          uploader:profiles(id, full_name, email)
        `)
        .eq("class_id", classId)
        .order("created_at", { ascending: false })
      
      if (error) throw error
      return (data || []) as ClassResource[]
    },
    enabled: !!classId,
  })
}

export function useCreateAnnouncement() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (input: CreateAnnouncementInput) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      // 1. Create announcement
      const { data: announcement, error: announcementError } = await supabase
        .from("class_announcements")
        .insert({
          class_id: input.classId,
          content: input.content,
          is_pinned: input.isPinned || false,
          author_id: user.id,
        })
        .select()
        .single()
      
      if (announcementError) throw announcementError
      
      // 2. Upload attachments if any
      if (input.files && input.files.length > 0) {
        for (const file of input.files) {
          const fileExt = file.name.split('.').pop()
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
          const filePath = `announcements/${announcement.id}/${fileName}`
          
          // Upload to storage
          const { error: uploadError } = await supabase.storage
            .from('class-attachments')
            .upload(filePath, file)
          
          if (uploadError) {
            console.error('File upload error:', uploadError)
            continue
          }
          
          // Get public URL
          const { data: { publicUrl } } = supabase.storage
            .from('class-attachments')
            .getPublicUrl(filePath)
          
          // Create attachment record
          await supabase.from('attachments').insert({
            entity_type: 'announcement',
            entity_id: announcement.id,
            file_name: file.name,
            file_url: publicUrl,
            file_type: file.type,
            file_size: file.size,
            uploaded_by: user.id,
          })
        }
      }
      
      return announcement as ClassAnnouncement
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["class-announcements", data.class_id] })
    },
  })
}

export function useCreateResource() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (input: CreateResourceInput) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase
        .from("class_resources")
        .insert({
          ...input,
          uploaded_by: user.id,
        })
        .select()
        .single()
      
      if (error) throw error
      return data as ClassResource
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["class-resources", data.class_id] })
    },
  })
}

// ============================================
// COMMENTS HOOKS
// ============================================

export function useAnnouncementComments(announcementId: string) {
  const supabase = createClient()
  
  return useQuery({
    queryKey: ["announcement-comments", announcementId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("announcement_comments")
        .select(`
          *,
          author:profiles(id, full_name, avatar_url)
        `)
        .eq("announcement_id", announcementId)
        .order("created_at", { ascending: true })
      
      if (error) throw error
      return (data || []) as Comment[]
    },
    enabled: !!announcementId,
    staleTime: 30 * 1000, // 30 seconds - comments change frequently
    gcTime: 2 * 60 * 1000,
  })
}

export function useAddComment() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (input: CreateCommentInput) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase
        .from("announcement_comments")
        .insert({
          announcement_id: input.announcementId,
          author_id: user.id,
          content: input.content,
        })
        .select(`
          *,
          author:profiles(id, full_name, avatar_url)
        `)
        .single()
      
      if (error) throw error
      return data as Comment
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["announcement-comments", data.announcement_id] })
      queryClient.invalidateQueries({ queryKey: ["class-announcements"] })
    },
  })
}

export function useUpdateComment() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ commentId, content }: { commentId: string; content: string }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      const { data, error } = await supabase
        .from("announcement_comments")
        .update({ content, updated_at: new Date().toISOString() })
        .eq("id", commentId)
        .eq("author_id", user.id) // Ensure only author can update
        .select(`
          *,
          author:profiles(id, full_name, avatar_url)
        `)
        .single()
      
      if (error) throw error
      return data as Comment
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["announcement-comments", data.announcement_id] })
    },
  })
}

export function useUpdateAnnouncement() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ announcementId, content }: { announcementId: string; content: string }) => {
      const { data, error } = await supabase
        .from('class_announcements')
        .update({ content, updated_at: new Date().toISOString() })
        .eq('id', announcementId)
        .select(`
          *,
          author:profiles(id, full_name, email, avatar_url)
        `)
        .single();

      if (error) throw error;
      return data as ClassAnnouncement;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['class-announcements', data.class_id] });
      queryClient.invalidateQueries({ queryKey: ['class-announcements'] });
    },
  });
}

export function useDeleteAnnouncement() {
  const supabase = createClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (announcementId: string) => {
      // Get class_id before deleting for cache invalidation
      const { data: announcement } = await supabase
        .from('class_announcements')
        .select('class_id')
        .eq('id', announcementId)
        .single();

      const { error } = await supabase
        .from('class_announcements')
        .delete()
        .eq('id', announcementId);

      if (error) throw error;
      return { classId: announcement?.class_id };
    },
    onSuccess: (data) => {
      if (data.classId) {
        queryClient.invalidateQueries({ queryKey: ['class-announcements', data.classId] });
        queryClient.invalidateQueries({ queryKey: ['class-announcements'] });
      }
    },
  });
}

export function useDeleteComment() {
  const supabase = createClient()
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (commentId: string) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      
      // First get the announcement_id for cache invalidation
      const { data: comment } = await supabase
        .from("announcement_comments")
        .select("announcement_id")
        .eq("id", commentId)
        .single()
      
      const { error } = await supabase
        .from("announcement_comments")
        .delete()
        .eq("id", commentId)
        .eq("author_id", user.id) // Ensure only author can delete
      
      if (error) throw error
      return { commentId, announcementId: comment?.announcement_id }
    },
    onSuccess: (data) => {
      if (data.announcementId) {
        queryClient.invalidateQueries({ queryKey: ["announcement-comments", data.announcementId] })
      }
    },
  })
}

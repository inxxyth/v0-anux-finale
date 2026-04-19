import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function checkUserRole() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, role_selected')
    .eq('id', user.id)
    .single()

  // If role not selected, redirect to role selection
  if (!profile?.role_selected || !profile?.role) {
    redirect('/auth/role-selection')
  }

  return {
    user,
    profile,
    role: profile.role,
  }
}

export async function requireStudentRole() {
  const { role } = await checkUserRole()

  if (role !== 'student') {
    redirect('/teacher-dashboard')
  }

  return { role }
}

export async function requireTeacherRole() {
  const { role } = await checkUserRole()

  if (role !== 'teacher') {
    redirect('/dashboard')
  }

  return { role }
}
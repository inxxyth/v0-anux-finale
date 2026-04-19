import { createClient } from '@/lib/supabase/server'
import { requireTeacherRole } from '@/lib/auth/role-check'
import { BookOpen, Users, Plus } from 'lucide-react'
import Link from 'next/link'

export default async function TeacherDashboard() {
  await requireTeacherRole()

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Fetch teacher's classes
  const { data: classes } = await supabase
    .from('user_classes')
    .select('*')
    .eq('user_id', user?.id ?? '')
    .order('created_at', { ascending: false })

  // Count total students across all classes
  const { data: studentClasses } = await supabase
    .from('student_classes')
    .select('*')

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b-4 border-foreground p-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-black mb-2">Teacher Dashboard</h1>
          <p className="text-muted-foreground font-bold">
            Welcome back! Here's your teaching overview.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_rgba(10,10,10,0.2)] p-6">
            <p className="text-sm font-bold text-muted-foreground mb-2">Classes Created</p>
            <p className="text-3xl font-black">{classes?.length || 0}</p>
          </div>

          <div className="border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_rgba(10,10,10,0.2)] p-6">
            <p className="text-sm font-bold text-muted-foreground mb-2">Total Students</p>
            <p className="text-3xl font-black">{studentClasses?.length || 0}</p>
          </div>

          <div className="border-4 border-foreground bg-background shadow-[4px_4px_0px_0px_rgba(10,10,10,0.2)] p-6">
            <p className="text-sm font-bold text-muted-foreground mb-2">Active Now</p>
            <p className="text-3xl font-black">0</p>
          </div>
        </div>

        {/* Classes Section */}
        <div className="border-4 border-foreground bg-background shadow-[6px_6px_0px_0px_rgba(10,10,10,0.2)] p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black">Your Classes</h2>
            <Link
              href="/dashboard/classes"
              className="border-2 border-foreground bg-[#2563eb] text-white px-4 py-2 font-black hover:bg-blue-700 flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Create Class
            </Link>
          </div>

          {classes && classes.length > 0 ? (
            <div className="space-y-3">
              {classes.map((cls) => (
                <div
                  key={cls.id}
                  className="border-2 border-foreground p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-black">{cls.name}</h3>
                      <p className="text-sm font-bold text-muted-foreground">
                        {cls.subject}
                      </p>
                      <div className="mt-2 inline-block px-3 py-1 border-2 border-foreground bg-blue-100 text-xs font-black">
                        Code: {cls.class_code}
                      </div>
                    </div>
                    <button className="px-3 py-1 border-2 border-foreground hover:bg-gray-100 font-bold text-sm">
                      Manage
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground font-bold mb-4">
                No classes yet. Create your first one!
              </p>
              <Link
                href="/dashboard/classes"
                className="border-2 border-foreground bg-[#2563eb] text-white px-4 py-2 font-black hover:bg-blue-700 inline-block"
              >
                Create Class
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { GraduationCap, User as UserIcon, Loader2, ChevronRight } from 'lucide-react';
import { cn } from "@/lib/utils";

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoSm = "border-2 border-foreground shadow-[3px_3px_0_0_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"
const neoBtn = "border-[3px] border-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"

type UserRole = 'student' | 'teacher';

interface RoleOption {
  id: UserRole;
  title: string;
  description: string;
  icon: React.ReactNode;
  features: string[];
  color: string;
}

export default function RoleSelectionPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Check if user is authenticated
    const checkAuth = async () => {
      const supabase = createClient();
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (!authUser) {
        router.push('/auth/login');
        return;
      }

      setUser(authUser);

      // Check if user has already selected a role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role_selected, user_role')
        .eq('id', authUser.id)
        .single();

      if (profile?.role_selected) {
        // User already selected role, redirect to appropriate dashboard
        router.push('/dashboard');
        return;
      }
    };

    checkAuth();
  }, [router]);

  const roleOptions: RoleOption[] = [
    {
      id: 'student',
      title: 'Student',
      description: 'I want to learn and improve my skills',
      icon: <UserIcon className="w-12 h-12" />,
      features: [
        'Join classes with unique codes',
        'Access AI-powered tutoring',
        'Track learning progress',
        'Submit assignments digitally',
        'Collaborate with classmates'
      ],
      color: 'bg-blue-500'
    },
    {
      id: 'teacher',
      title: 'Teacher',
      description: 'I want to teach and create courses',
      icon: <GraduationCap className="w-12 h-12" />,
      features: [
        'Create and manage classes',
        'Generate unique class codes',
        'Track student progress',
        'Create assignments and materials',
        'Access teaching analytics'
      ],
      color: 'bg-green-500'
    }
  ];

  const handleRoleSelection = async () => {
    if (!selectedRole || !user) return;

    setIsLoading(true);

    try {
      const supabase = createClient();

      // Update user profile with selected role
      const { error } = await supabase
        .from('profiles')
        .update({ 
          user_role: selectedRole,
          role_selected: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) {
        console.error('Error updating role:', error);
        // For now, we'll proceed even if there's an error
        // In production, you'd want to handle this properly
      }

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (error) {
      console.error('Role selection error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className={cn(neoCard, "p-8")}>
          <div className="flex items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin" />
            <span className="font-bold text-lg">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#2563eb10_1px,transparent_1px),linear-gradient(to_bottom,#2563eb10_1px,transparent_1px)] bg-[size:24px_24px]" />
      
      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className={cn(neoCard, "p-4")}>
              <GraduationCap className="w-12 h-12 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4">
            Choose Your Role
          </h1>
          <p className="text-xl text-muted-foreground font-semibold max-w-2xl mx-auto">
            Which best describes you? This helps us personalize your Anux Learning experience.
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {roleOptions.map((role) => (
            <div
              key={role.id}
              onClick={() => setSelectedRole(role.id)}
              className={cn(
                neoCard,
                "p-8 cursor-pointer transition-all duration-300 group",
                selectedRole === role.id
                  ? "ring-4 ring-primary ring-offset-4 bg-primary/5"
                  : "hover:shadow-[8px_8px_0px_0px_#000000]"
              )}
            >
              <div className="flex items-center gap-6 mb-6">
                <div className={cn(
                  "w-20 h-20 rounded-full flex items-center justify-center text-white transition-transform duration-300",
                  role.color,
                  selectedRole === role.id ? "scale-110" : "group-hover:scale-105"
                )}>
                  {role.icon}
                </div>
                <div>
                  <h2 className="text-3xl font-black mb-2">{role.title}</h2>
                  <p className="text-lg text-muted-foreground font-medium">
                    {role.description}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-bold text-lg">What you'll get:</h3>
                <ul className="space-y-2">
                  {role.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <span className="font-medium">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {selectedRole === role.id && (
                <div className="mt-6 flex items-center gap-2 text-primary font-bold">
                  <span>Selected</span>
                  <ChevronRight className="w-5 h-5" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Continue Button */}
        <div className="text-center">
          <button
            onClick={handleRoleSelection}
            disabled={!selectedRole || isLoading}
            className={cn(
              neoBtn,
              "px-8 py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 mx-auto"
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Setting up your experience...
              </>
            ) : (
              <>
                Continue as {selectedRole ? roleOptions.find(r => r.id === selectedRole)?.title : '...'}
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
          
          {!selectedRole && (
            <p className="mt-4 text-muted-foreground font-medium">
              Please select a role to continue
            </p>
          )}
        </div>

        {/* Footer info */}
        <div className="text-center mt-16">
          <p className="text-sm text-muted-foreground">
            You can always change your role later in settings
          </p>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { GraduationCap, User as UserIcon, Loader2, ChevronRight } from 'lucide-react';
import { cn } from "@/lib/utils";
import { materialCard, materialButton, materialIcon, materialTypography, dashboardComponents } from '@/lib/material-design';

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

      // Redirect to role-specific onboarding
      router.push(`/onboarding/${selectedRole}`);
    } catch (error) {
      console.error('Role selection error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-card flex items-center justify-center">
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className={cn(materialTypography.bodyLarge, "font-medium")}>Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-card p-6">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--primary)_1px,transparent_1px),linear-gradient(to_bottom,var(--primary)_1px,transparent_1px)] bg-[size:24px_24px] opacity-5" />
      
      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="flex justify-center mb-6">
            <div className={cn(materialIcon.large, "bg-primary text-white")}>
              <GraduationCap className="w-12 h-12" />
            </div>
          </div>
          <h1 className={cn(materialTypography.headlineLarge, "mb-4")}>
            Choose Your Role
          </h1>
          <p className={cn(materialTypography.bodyLarge, "text-muted-foreground max-w-2xl mx-auto")}>
            Which best describes you? This helps us personalize your Anux Learning experience.
          </p>
        </motion.div>

        {/* Role Selection Cards - Material Design */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {roleOptions.map((role, index) => (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              onClick={() => setSelectedRole(role.id)}
              className={cn(
                dashboardComponents.actionCard,
                "p-8 cursor-pointer transition-all duration-300 group",
                selectedRole === role.id
                  ? "ring-4 ring-primary ring-offset-4 bg-primary/5"
                  : "hover:shadow-lg"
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
                  <h2 className={cn(materialTypography.headlineSmall, "mb-2")}>{role.title}</h2>
                  <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>
                    {role.description}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className={cn(materialTypography.titleMedium, "font-medium")}>What you'll get:</h3>
                <ul className="space-y-2">
                  {role.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <span className={cn(materialTypography.bodyMedium, "font-medium")}>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {selectedRole === role.id && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="mt-6 flex items-center gap-2 text-primary font-medium"
                >
                  <span>Selected</span>
                  <ChevronRight className="w-5 h-5" />
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Continue Button - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center"
        >
          <button
            onClick={handleRoleSelection}
            disabled={!selectedRole || isLoading}
            className={cn(
              materialButton.contained,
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
            <p className={cn(materialTypography.bodyMedium, "mt-4 text-muted-foreground")}>
              Please select a role to continue
            </p>
          )}
        </motion.div>

        {/* Footer info - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-center mt-16"
        >
          <p className={cn(materialTypography.bodySmall, "text-muted-foreground")}>
            You can always change your role later in settings
          </p>
        </motion.div>
      </div>
    </div>
  );
}

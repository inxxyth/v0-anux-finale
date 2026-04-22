'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';
import { cn } from "@/lib/utils";
import { materialCard, materialTypography } from '@/lib/material-design';

interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  user_role: 'student' | 'teacher';
  role_selected: boolean;
  onboarding_completed?: boolean;
}

interface RoleMiddlewareProps {
  children: React.ReactNode;
  requireRoleSelection?: boolean;
  allowedRoles?: ('student' | 'teacher')[];
}

export function RoleMiddleware({ 
  children, 
  requireRoleSelection = true,
  allowedRoles 
}: RoleMiddlewareProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const checkUserRole = async () => {
      try {
        const supabase = createClient();
        
        // Check if user is authenticated
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        
        if (authError || !user) {
          // Redirect to login if not authenticated
          const currentPath = encodeURIComponent(pathname);
          router.push(`/auth/login?next=${currentPath}`);
          return;
        }

        // Get user profile with role information
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('id, email, full_name, user_role, role_selected, onboarding_completed')
          .eq('id', user.id)
          .single();

        if (profileError) {
          console.error('Profile fetch error:', profileError);
          // Try to create profile if it doesn't exist
          const { error: insertError } = await supabase
            .from('profiles')
            .insert({
              id: user.id,
              email: user.email,
              full_name: user.user_metadata?.full_name || null,
              user_role: 'student',
              role_selected: false
            });

          if (insertError) {
            console.error('Profile creation error:', insertError);
            setIsLoading(false);
            return;
          }

          // Retry fetching the profile
          const { data: retryProfile } = await supabase
            .from('profiles')
            .select('id, email, full_name, user_role, role_selected')
            .eq('id', user.id)
            .single();

          setProfile(retryProfile);
        } else {
          setProfile(profileData);
        }
      } catch (error) {
        console.error('Role middleware error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkUserRole();
  }, [router, pathname]);

  useEffect(() => {
    if (!profile) return;

    // Check if role selection is required but not completed
    if (requireRoleSelection && !profile.role_selected) {
      router.push('/role-selection');
      return;
    }

    // Check if onboarding is required but not completed (only after role is selected)
    if (profile.role_selected && !profile.onboarding_completed) {
      // Skip onboarding check for onboarding page itself
      if (pathname !== '/onboarding') {
        router.push('/onboarding');
        return;
      }
    }

    // Check if user has required role for this route
    if (allowedRoles && !allowedRoles.includes(profile.user_role)) {
      // Redirect to appropriate dashboard based on role
      if (profile.user_role === 'teacher') {
        router.push('/dashboard');
      } else {
        router.push('/dashboard');
      }
      return;
    }
  }, [profile, router, pathname, requireRoleSelection, allowedRoles]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-card flex items-center justify-center">
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className={cn(materialTypography.bodyLarge, "font-medium")}>Setting up your experience...</span>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// Hook to get current user profile
export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const getProfile = async () => {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setProfile(null);
        setIsLoading(false);
        return;
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('id, email, full_name, user_role, role_selected, onboarding_completed')
        .eq('id', user.id)
        .single();

      setProfile(profileData);
    } catch (error) {
      console.error('Profile fetch error:', error);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getProfile();
  }, []);

  return { profile, isLoading, refetch: getProfile };
}

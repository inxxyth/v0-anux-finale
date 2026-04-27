'use client';

import React, { useState, useEffect } from 'react';
import { useProfile } from '@/lib/hooks/use-data';
import { useUserStreak } from '@/lib/hooks/use-user-streak';
import { materialCard, materialButton, materialIcon, materialTypography, dashboardComponents } from '@/lib/material-design';
import { cn } from '@/lib/utils';
import { Loader2, User, Mail, Crown, GraduationCap } from 'lucide-react';
import Image from 'next/image';

const Profile = () => {
  const { data: profile, isLoading, error } = useProfile();
  const { data: userStreak } = useUserStreak();
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');

  useEffect(() => {
    if (profile?.full_name) {
      setFullName(profile.full_name);
    }
  }, [profile?.full_name]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className={cn(materialCard.elevated, "p-8 text-center")}>
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className={materialTypography.bodyLarge}>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className={cn(materialCard.elevated, "p-8 text-center")}>
          <p className={materialTypography.bodyLarge}>Failed to load profile</p>
          <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>
            Please try refreshing the page
          </p>
        </div>
      </div>
    );
  }

  const getInitials = (name: string | null) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const onboardingMetadata = profile.onboarding_metadata || {};
  const curriculum = onboardingMetadata.curriculum || 'Not set';
  const grade = onboardingMetadata.grade || 'Not set';

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Profile Header */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex items-start gap-6">
            <div className="relative">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name || 'Profile'}
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <div className={cn(
                  materialIcon.large, 
                  "bg-primary text-primary-foreground w-24 h-24 text-3xl"
                )}>
                  {getInitials(profile.full_name)}
                </div>
              )}
            </div>
            
            <div className="flex-1">
              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className={cn(materialTypography.labelMedium, "block mb-2")}>
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full p-3 border-2 border-border rounded-lg"
                      placeholder="Enter your name"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button className={cn(materialButton.contained)}>
                      Save
                    </button>
                    <button 
                      onClick={() => setIsEditing(false)}
                      className={cn(materialButton.outlined)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h1 className={cn(materialTypography.headlineLarge)}>
                    {profile.full_name || 'Anonymous User'}
                  </h1>
                  <p className={cn(materialTypography.bodyLarge, "text-muted-foreground mt-1")}>
                    {profile.email}
                  </p>
                  
                  <div className="flex gap-3 mt-4 flex-wrap">
                    <span className={cn(
                      "inline-flex items-center gap-2 px-3 py-1.5 rounded-full border-2",
                      profile.user_role === 'teacher' 
                        ? "bg-purple-100 border-purple-200 text-purple-700" 
                        : "bg-blue-100 border-blue-200 text-blue-700"
                    )}>
                      <GraduationCap className="w-4 h-4" />
                      {profile.user_role === 'teacher' ? 'Teacher' : 'Student'}
                    </span>
                    
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary border-2 border-border">
                      <Crown className="w-4 h-4" />
                      {profile.subscription_plan || 'Free'}
                    </span>
                    
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary border-2 border-border">
                      {curriculum}
                    </span>
                    
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary border-2 border-border">
                      {grade}
                    </span>
                  </div>
                  
                  <button 
                    onClick={() => setIsEditing(true)}
                    className={cn(materialButton.outlined, "mt-4")}
                  >
                    Edit Profile
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Account Stats */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <h2 className={cn(materialTypography.headlineSmall, "mb-6")}>Account Overview</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className={cn(dashboardComponents.statCard)}>
              <div className={cn(materialTypography.displayLarge, "font-medium text-primary")}>
                {userStreak?.current_streak || 0}
              </div>
              <div className={cn(materialTypography.labelSmall, "text-muted-foreground")}>
                Day Streak
              </div>
            </div>
            <div className={cn(dashboardComponents.statCard)}>
              <div className={cn(materialTypography.displayLarge, "font-medium text-primary")}>
                {userStreak?.longest_streak || 0}
              </div>
              <div className={cn(materialTypography.labelSmall, "text-muted-foreground")}>
                Best Streak
              </div>
            </div>
            <div className={cn(dashboardComponents.statCard)}>
              <div className={cn(materialTypography.displayLarge, "font-medium text-primary")}>
                --
              </div>
              <div className={cn(materialTypography.labelSmall, "text-muted-foreground")}>
                Study Hours
              </div>
            </div>
            <div className={cn(dashboardComponents.statCard)}>
              <div className={cn(materialTypography.displayLarge, "font-medium text-primary")}>
                --
              </div>
              <div className={cn(materialTypography.labelSmall, "text-muted-foreground")}>
                Classes
              </div>
            </div>
          </div>
        </div>

        {/* Learning Profile (Coming Soon) */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={cn(materialTypography.headlineSmall)}>Learning Profile</h2>
            <span className="px-3 py-1 text-sm bg-secondary border-2 border-border rounded-full">
              Coming Soon
            </span>
          </div>
          <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>
            Your personalized learning analytics, study patterns, and AI-generated insights 
            will appear here as you use the platform more.
          </p>
        </div>

        {/* AI Settings (Coming Soon) */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={cn(materialTypography.headlineSmall)}>AI Personalization</h2>
            <span className="px-3 py-1 text-sm bg-secondary border-2 border-border rounded-full">
              Coming Soon
            </span>
          </div>
          <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>
            Customize how the AI tutor adapts to your learning style and preferences.
          </p>
        </div>

        {/* Account Actions */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <h2 className={cn(materialTypography.headlineSmall, "mb-6")}>Account Actions</h2>
          
          <div className="space-y-4">
            <button className={cn(materialButton.outlined, "w-full justify-start")}>
              <Mail className="w-5 h-5 mr-3" />
              Change Email
            </button>
            
            <button className={cn(materialButton.outlined, "w-full justify-start")}>
              <User className="w-5 h-5 mr-3" />
              Change Password
            </button>
          </div>
          
          <div className="mt-6 p-6 bg-red-50 border-2 border-red-200 rounded-lg">
            <h3 className={cn(materialTypography.titleMedium, "text-red-700 mb-2")}>
              Danger Zone
            </h3>
            <p className={cn(materialTypography.bodyMedium, "text-red-600 mb-4")}>
              Once you delete your account, there is no going back. Please be certain.
            </p>
            <button className="bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 transition-colors">
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

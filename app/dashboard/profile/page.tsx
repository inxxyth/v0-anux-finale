'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '../../../lib/supabase/client';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { materialCard, materialButton, materialIcon, materialTypography, dashboardComponents } from '@/lib/material-design';
import { cn } from '@/lib/utils';

interface ProfileData {
  name: string;
  curriculum: string;
  grade: string;
  learningArchetype: string;
  archetypeDescription: string;
  learningStyles: {
    visual: number;
    reading: number;
    audio: number;
    kinesthetic: number;
    problemSolving: number;
    social: number;
  };
  academicFingerprint: {
    focus: number;
    consistency: number;
    challengeSeeking: number;
    collaboration: number;
    independence: number;
    creativity: number;
  };
  favoriteSubjects: string[];
  challengingSubjects: string[];
  mostStudied: string[];
  totalStudyHours: number;
  aiConversations: number;
  notesCreated: number;
  classesJoined: number;
  currentStreak: number;
  longestStreak: number;
  aiSettings: {
    adaptFocusSpan: boolean;
    useCurriculum: boolean;
    trackPatterns: boolean;
    challengeLevel: number;
  };
}

const Profile = () => {
  const [profileData, setProfileData] = useState<ProfileData>({
    name: 'Alex Johnson',
    curriculum: 'Cambridge IGCSE',
    grade: 'Grade 10',
    learningArchetype: 'The Visual Problem-Solver',
    archetypeDescription: 'You learn best through visual patterns and hands-on problem-solving. You excel at seeing connections between concepts.',
    learningStyles: {
      visual: 85,
      reading: 60,
      audio: 45,
      kinesthetic: 75,
      problemSolving: 90,
      social: 55
    },
    academicFingerprint: {
      focus: 75,
      consistency: 80,
      challengeSeeking: 85,
      collaboration: 60,
      independence: 70,
      creativity: 90
    },
    favoriteSubjects: ['Mathematics', 'Physics', 'Computer Science'],
    challengingSubjects: ['Literature', 'History'],
    mostStudied: ['Mathematics', 'Physics'],
    totalStudyHours: 156,
    aiConversations: 42,
    notesCreated: 89,
    classesJoined: 8,
    currentStreak: 7,
    longestStreak: 21,
    aiSettings: {
      adaptFocusSpan: true,
      useCurriculum: true,
      trackPatterns: true,
      challengeLevel: 4
    }
  });

  const [editingLearningStyles, setEditingLearningStyles] = useState(false);
  const [editingSubjects, setEditingSubjects] = useState(false);
  const [showAccountSettings, setShowAccountSettings] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [saving, setSaving] = useState(false);

  const supabase = createClient();

  const radarData = [
    { subject: 'Focus', value: profileData.academicFingerprint.focus },
    { subject: 'Consistency', value: profileData.academicFingerprint.consistency },
    { subject: 'Challenge', value: profileData.academicFingerprint.challengeSeeking },
    { subject: 'Collaboration', value: profileData.academicFingerprint.collaboration },
    { subject: 'Independence', value: profileData.academicFingerprint.independence },
    { subject: 'Creativity', value: profileData.academicFingerprint.creativity }
  ];

  const saveToSupabase = async (updates: Partial<ProfileData>) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          user_id: (await supabase.auth.getUser()).data.user?.id,
          ...updates,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateProfile = (updates: Partial<ProfileData>) => {
    setProfileData(prev => ({ ...prev, ...updates }));
    saveToSupabase(updates);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getArchetypeEmoji = (archetype: string) => {
    if (archetype.includes('Visual')) return '';
    if (archetype.includes('Deep')) return '';
    if (archetype.includes('Quick')) return '';
    if (archetype.includes('Creative')) return '';
    return '';
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* SECTION 1 - Academic Identity */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex items-start gap-6">
            <div className={cn(materialIcon.large, "bg-primary text-primary-foreground")}>
              {getInitials(profileData.name)}
            </div>
            <div className="flex-1">
              <h1 className={cn(materialTypography.headlineLarge)}>{profileData.name}</h1>
              <div className="flex gap-3 mt-2">
                <span className="bg-secondary border-2 border-border px-3 py-1 font-medium">{profileData.curriculum}</span>
                <span className="bg-secondary border-2 border-border px-3 py-1 font-medium">{profileData.grade}</span>
              </div>
            </div>
            <button className={cn(materialButton.contained)}>
              Edit Profile
            </button>
          </div>
          
          <div className="mt-6 bg-secondary border-2 border-border p-6 rounded-lg">
            <h2 className={cn(materialTypography.headlineSmall, "mb-2")}>Learning Archetype</h2>
            <h3 className={cn(materialTypography.titleLarge, "mb-2")}>{profileData.learningArchetype} {getArchetypeEmoji(profileData.learningArchetype)}</h3>
            <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>{profileData.archetypeDescription}</p>
          </div>
        </div>

        {/* SECTION 2 - Learning Styles */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex justify-between items-center mb-6">
            <h2 className={cn(materialTypography.headlineSmall)}>How You Learn</h2>
            {!editingLearningStyles ? (
              <button 
                onClick={() => setEditingLearningStyles(true)}
                className={cn(materialButton.contained)}
              >
                Update
              </button>
            ) : (
              <button 
                onClick={() => setEditingLearningStyles(false)}
                className={cn(materialButton.contained)}
              >
                Done
              </button>
            )}
          </div>
          
          <div className="space-y-4">
            {Object.entries(profileData.learningStyles).map(([style, value]) => (
              <div key={style} className="space-y-2">
                <div className="flex justify-between">
                  <span className={cn(materialTypography.labelMedium, "capitalize")}>{style.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <span className={cn(materialTypography.labelMedium)}>{value}%</span>
                </div>
                <div className="w-full bg-muted border-2 border-border h-8 rounded-lg">
                  <div 
                    className="bg-primary h-full border-r-2 border-border transition-all duration-300"
                    style={{ width: `${value}%` }}
                  />
                </div>
                {editingLearningStyles && (
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={value}
                    onChange={(e) => updateProfile({
                      learningStyles: {
                        ...profileData.learningStyles,
                        [style]: parseInt(e.target.value)
                      }
                    })}
                    className="w-full"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 3 - Academic Fingerprint */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <h2 className={cn(materialTypography.headlineSmall, "mb-6")}>Your Academic Fingerprint</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="border" strokeWidth={2} />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'foreground' }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: 'foreground' }} />
                <Radar 
                  name="Profile" 
                  dataKey="value" 
                  stroke="#2563eb" 
                  fill="#2563eb" 
                  fillOpacity={0.6}
                  strokeWidth={3}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <p className={cn(materialTypography.bodySmall, "text-center text-muted-foreground mt-4")}>Based on your last 30 days of activity</p>
        </div>

        {/* SECTION 4 - Subject Profile */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <div className="flex justify-between items-center mb-6">
            <h2 className={cn(materialTypography.headlineSmall)}>Subject Profile</h2>
            <button 
              onClick={() => setEditingSubjects(!editingSubjects)}
              className={cn(materialButton.contained)}
            >
              Edit
            </button>
          </div>
          
          <div className="space-y-6">
            <div>
              <h3 className={cn(materialTypography.titleMedium, "mb-3")}>Favorite Subjects</h3>
              <div className="flex flex-wrap gap-2">
                {profileData.favoriteSubjects.map(subject => (
                  <span key={subject} className="bg-secondary border-2 border-border px-3 py-1 font-medium">{subject}</span>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className={cn(materialTypography.titleMedium, "mb-3")}>Subjects I Find Challenging</h3>
              <div className="flex flex-wrap gap-2">
                {profileData.challengingSubjects.map(subject => (
                  <span key={subject} className="bg-destructive/10 border-2 border-border px-3 py-1 font-medium text-destructive">{subject}</span>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className={cn(materialTypography.titleMedium, "mb-3")}>Most Studied</h3>
              <div className="flex flex-wrap gap-2">
                {profileData.mostStudied.map(subject => (
                  <span key={subject} className="bg-secondary border-2 border-border px-3 py-1 font-medium">{subject}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 5 - Learning Stats */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <h2 className={cn(materialTypography.headlineSmall, "mb-6")}>Learning Stats</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className={cn(dashboardComponents.statCard)}>
              <div className={cn(materialTypography.displayLarge, "font-medium text-primary")}>{profileData.totalStudyHours}</div>
              <div className={cn(materialTypography.labelSmall, "text-muted-foreground")}>Total Study Hours</div>
            </div>
            <div className={cn(dashboardComponents.statCard)}>
              <div className={cn(materialTypography.displayLarge, "font-medium text-primary")}>{profileData.aiConversations}</div>
              <div className={cn(materialTypography.labelSmall, "text-muted-foreground")}>AI Conversations</div>
            </div>
            <div className={cn(dashboardComponents.statCard)}>
              <div className={cn(materialTypography.displayLarge, "font-medium text-primary")}>{profileData.notesCreated}</div>
              <div className={cn(materialTypography.labelSmall, "text-muted-foreground")}>Notes Created</div>
            </div>
            <div className={cn(dashboardComponents.statCard)}>
              <div className={cn(materialTypography.displayLarge, "font-medium text-primary")}>{profileData.classesJoined}</div>
              <div className={cn(materialTypography.labelSmall, "text-muted-foreground")}>Classes Joined</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className={cn(dashboardComponents.statCard)}>
              <div className={cn(materialTypography.displayLarge, "font-medium text-primary")}>{profileData.currentStreak}</div>
              <div className={cn(materialTypography.labelSmall, "text-muted-foreground")}>Current Streak</div>
            </div>
            <div className={cn(dashboardComponents.statCard)}>
              <div className={cn(materialTypography.displayLarge, "font-medium text-primary")}>{profileData.longestStreak}</div>
              <div className={cn(materialTypography.labelSmall, "text-muted-foreground")}>Longest Streak</div>
            </div>
          </div>
        </div>

        {/* SECTION 6 - AI Personalization Settings */}
        <div className={cn(materialCard.elevated, "p-8")}>
          <h2 className={cn(materialTypography.headlineSmall, "mb-6")}>AI Personalization Settings</h2>
          <div className="space-y-4">
            <label className="flex items-center justify-between p-3 bg-secondary border-2 border-border rounded-lg">
              <span className={cn(materialTypography.labelMedium)}>Adapt AI to focus span</span>
              <input
                type="checkbox"
                checked={profileData.aiSettings.adaptFocusSpan}
                onChange={(e) => updateProfile({
                  aiSettings: {
                    ...profileData.aiSettings,
                    adaptFocusSpan: e.target.checked
                  }
                })}
                className="w-6 h-6"
              />
            </label>
            
            <label className="flex items-center justify-between p-3 bg-secondary border-2 border-border rounded-lg">
              <span className={cn(materialTypography.labelMedium)}>Use curriculum in AI responses</span>
              <input
                type="checkbox"
                checked={profileData.aiSettings.useCurriculum}
                onChange={(e) => updateProfile({
                  aiSettings: {
                    ...profileData.aiSettings,
                    useCurriculum: e.target.checked
                  }
                })}
                className="w-6 h-6"
              />
            </label>
            
            <label className="flex items-center justify-between p-3 bg-secondary border-2 border-border rounded-lg">
              <span className={cn(materialTypography.labelMedium)}>Track learning patterns</span>
              <input
                type="checkbox"
                checked={profileData.aiSettings.trackPatterns}
                onChange={(e) => updateProfile({
                  aiSettings: {
                    ...profileData.aiSettings,
                    trackPatterns: e.target.checked
                  }
                })}
                className="w-6 h-6"
              />
            </label>
            
            <div className="p-3 bg-secondary border-2 border-border rounded-lg">
              <label className={cn(materialTypography.labelMedium, "block mb-3")}>
                Challenge level ({profileData.aiSettings.challengeLevel})
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={profileData.aiSettings.challengeLevel}
                onChange={(e) => updateProfile({
                  aiSettings: {
                    ...profileData.aiSettings,
                    challengeLevel: parseInt(e.target.value)
                  }
                })}
                className="w-full"
              />
              <div className="flex justify-between text-sm mt-2">
                <span>Gentle</span>
                <span>Very Challenging</span>
              </div>
            </div>
            
            <button className={cn(materialButton.contained, "w-full bg-destructive hover:bg-destructive/90")}>
              Reset Learning Profile
            </button>
          </div>
        </div>

        {/* SECTION 7 - Account Settings */}
        <div className={cn(materialCard.elevated)}>
          <button
            onClick={() => setShowAccountSettings(!showAccountSettings)}
            className="w-full p-6 text-left flex justify-between items-center font-medium text-xl"
          >
            Account Settings
            <span className="text-2xl">{showAccountSettings ? '×' : '+'}</span>
          </button>
          
          {showAccountSettings && (
            <div className="p-6 border-t-2 border-border space-y-4">
              <div className="p-3 bg-secondary border-2 border-border rounded-lg">
                <label className={cn(materialTypography.labelMedium, "block mb-2")}>Name</label>
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => updateProfile({ name: e.target.value })}
                  className="w-full p-2 border-2 border-border rounded-lg"
                />
              </div>
              
              <button className={cn(materialButton.contained, "w-full")}>
                Change Password
              </button>
              
              <div className="p-4 bg-destructive/10 border-2 border-destructive rounded-lg">
                <h3 className={cn(materialTypography.titleMedium, "mb-2")}>Danger Zone</h3>
                <button className={cn(materialButton.contained, "bg-destructive hover:bg-destructive/90")}>
                  Delete Account
                </button>
              </div>
            </div>
          )}
        </div>
        
        {saving && (
          <div className="fixed bottom-4 right-4 bg-destructive text-destructive-foreground border-2 border-border px-4 py-2 font-medium rounded-lg">
            Saving...
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;

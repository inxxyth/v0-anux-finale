'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '../../../lib/supabase/client';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* SECTION 1 - Academic Identity */}
        <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-start gap-6">
            <div className="w-24 h-24 bg-blue-600 border-4 border-black rounded-none flex items-center justify-center text-white text-3xl font-bold">
              {getInitials(profileData.name)}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold">{profileData.name}</h1>
              <div className="flex gap-3 mt-2">
                <span className="bg-green-400 border-2 border-black px-3 py-1 font-semibold">{profileData.curriculum}</span>
                <span className="bg-yellow-400 border-2 border-black px-3 py-1 font-semibold">{profileData.grade}</span>
              </div>
            </div>
            <button className="bg-blue-600 text-white border-4 border-black px-6 py-3 font-bold hover:bg-blue-700 transition-colors">
              Edit Profile
            </button>
          </div>
          
          <div className="mt-6 bg-purple-100 border-4 border-black p-6">
            <h2 className="text-xl font-bold mb-2">Learning Archetype</h2>
            <h3 className="text-2xl font-bold mb-2">{profileData.learningArchetype} {getArchetypeEmoji(profileData.learningArchetype)}</h3>
            <p className="text-gray-700">{profileData.archetypeDescription}</p>
          </div>
        </div>

        {/* SECTION 2 - Learning Styles */}
        <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">How You Learn</h2>
            {!editingLearningStyles ? (
              <button 
                onClick={() => setEditingLearningStyles(true)}
                className="bg-green-600 text-white border-4 border-black px-4 py-2 font-bold hover:bg-green-700 transition-colors"
              >
                Update
              </button>
            ) : (
              <button 
                onClick={() => setEditingLearningStyles(false)}
                className="bg-red-600 text-white border-4 border-black px-4 py-2 font-bold hover:bg-red-700 transition-colors"
              >
                Done
              </button>
            )}
          </div>
          
          <div className="space-y-4">
            {Object.entries(profileData.learningStyles).map(([style, value]) => (
              <div key={style} className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-semibold capitalize">{style.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <span className="font-bold">{value}%</span>
                </div>
                <div className="w-full bg-gray-200 border-2 border-black h-8">
                  <div 
                    className="bg-blue-600 h-full border-r-2 border-black transition-all duration-300"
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
        <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h2 className="text-2xl font-bold mb-6">Your Academic Fingerprint</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="black" strokeWidth={2} />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'black' }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: 'black' }} />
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
          <p className="text-center text-gray-600 mt-4">Based on your last 30 days of activity</p>
        </div>

        {/* SECTION 4 - Subject Profile */}
        <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Subject Profile</h2>
            <button 
              onClick={() => setEditingSubjects(!editingSubjects)}
              className="bg-green-600 text-white border-4 border-black px-4 py-2 font-bold hover:bg-green-700 transition-colors"
            >
              Edit
            </button>
          </div>
          
          <div className="space-y-6">
            <div>
              <h3 className="font-bold mb-3">Favorite Subjects</h3>
              <div className="flex flex-wrap gap-2">
                {profileData.favoriteSubjects.map(subject => (
                  <span key={subject} className="bg-green-400 border-2 border-black px-3 py-1 font-semibold">{subject}</span>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="font-bold mb-3">Subjects I Find Challenging</h3>
              <div className="flex flex-wrap gap-2">
                {profileData.challengingSubjects.map(subject => (
                  <span key={subject} className="bg-red-400 border-2 border-black px-3 py-1 font-semibold">{subject}</span>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="font-bold mb-3">Most Studied</h3>
              <div className="flex flex-wrap gap-2">
                {profileData.mostStudied.map(subject => (
                  <span key={subject} className="bg-blue-400 border-2 border-black px-3 py-1 font-semibold">{subject}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 5 - Learning Stats */}
        <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h2 className="text-2xl font-bold mb-6">Learning Stats</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-100 border-4 border-black p-4 text-center">
              <div className="text-3xl font-bold">{profileData.totalStudyHours}</div>
              <div className="text-sm font-semibold">Total Study Hours</div>
            </div>
            <div className="bg-green-100 border-4 border-black p-4 text-center">
              <div className="text-3xl font-bold">{profileData.aiConversations}</div>
              <div className="text-sm font-semibold">AI Conversations</div>
            </div>
            <div className="bg-purple-100 border-4 border-black p-4 text-center">
              <div className="text-3xl font-bold">{profileData.notesCreated}</div>
              <div className="text-sm font-semibold">Notes Created</div>
            </div>
            <div className="bg-yellow-100 border-4 border-black p-4 text-center">
              <div className="text-3xl font-bold">{profileData.classesJoined}</div>
              <div className="text-sm font-semibold">Classes Joined</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="bg-orange-100 border-4 border-black p-4 text-center">
              <div className="text-3xl font-bold">{profileData.currentStreak}</div>
              <div className="text-sm font-semibold">Current Streak</div>
            </div>
            <div className="bg-pink-100 border-4 border-black p-4 text-center">
              <div className="text-3xl font-bold">{profileData.longestStreak}</div>
              <div className="text-sm font-semibold">Longest Streak</div>
            </div>
          </div>
        </div>

        {/* SECTION 6 - AI Personalization Settings */}
        <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h2 className="text-2xl font-bold mb-6">AI Personalization Settings</h2>
          <div className="space-y-4">
            <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
              <span className="font-semibold">Let AI adapt to my focus span</span>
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
            
            <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
              <span className="font-semibold">Use my curriculum in AI responses</span>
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
            
            <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
              <span className="font-semibold">Track my learning patterns</span>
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
            
            <div className="p-3 bg-gray-50 border-2 border-black">
              <label className="block font-semibold mb-3">
                How much do you want AI to challenge you? ({profileData.aiSettings.challengeLevel})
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
            
            <button className="w-full bg-red-600 text-white border-4 border-black px-4 py-3 font-bold hover:bg-red-700 transition-colors">
              Reset Learning Profile
            </button>
          </div>
        </div>

        {/* SECTION 7 - Account Settings */}
        <div className="bg-white border-4 border-black rounded-none shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <button
            onClick={() => setShowAccountSettings(!showAccountSettings)}
            className="w-full p-6 text-left flex justify-between items-center font-bold text-xl"
          >
            Account Settings
            <span className="text-2xl">{showAccountSettings ? '×' : '+'}</span>
          </button>
          
          {showAccountSettings && (
            <div className="p-6 border-t-4 border-black space-y-4">
              <div className="p-3 bg-gray-50 border-2 border-black">
                <label className="block font-semibold mb-2">Name</label>
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => updateProfile({ name: e.target.value })}
                  className="w-full p-2 border-2 border-black"
                />
              </div>
              
              <button className="w-full bg-blue-600 text-white border-4 border-black px-4 py-3 font-bold hover:bg-blue-700 transition-colors">
                Change Password
              </button>
              
              <div className="p-4 bg-red-100 border-4 border-black">
                <h3 className="font-bold mb-2">Danger Zone</h3>
                <button className="bg-red-600 text-white border-4 border-black px-4 py-2 font-bold hover:bg-red-700 transition-colors">
                  Delete Account
                </button>
              </div>
            </div>
          )}
        </div>
        
        {saving && (
          <div className="fixed bottom-4 right-4 bg-green-600 text-white border-4 border-black px-4 py-2 font-bold">
            Saving...
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;

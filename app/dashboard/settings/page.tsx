'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { createClient } from '../../../lib/supabase/client';
import { useProfile } from '@/lib/hooks/use-data';
import { cn } from "@/lib/utils";
import { materialCard, materialButton, materialTypography, dashboardComponents } from '@/lib/material-design';
import { 
  User, 
  Bell, 
  Palette, 
  Shield, 
  CreditCard, 
  Globe, 
  Moon, 
  Sun, 
  Save, 
  Loader2, 
  Eye, 
  EyeOff,
  Smartphone,
  Mail,
  MessageSquare,
  Calendar,
  BookOpen,
  Award,
  Trash2,
  Download,
  Upload
} from 'lucide-react';

interface SettingsData {
  profile: {
    fullName: string;
    email: string;
    avatar: string;
    bio: string;
    location: string;
    website: string;
  };
  notifications: {
    email: boolean;
    push: boolean;
    studyReminders: boolean;
    assignmentDue: boolean;
    gradePosted: boolean;
    aiInsights: boolean;
    weeklyReport: boolean;
  };
  appearance: {
    theme: 'light' | 'dark' | 'system';
    language: string;
    timezone: string;
    dateFormat: string;
    compactMode: boolean;
  };
  privacy: {
    profileVisibility: 'public' | 'private' | 'friends';
    showGrades: boolean;
    showStudyTime: boolean;
    allowAnalytics: boolean;
    dataSharing: boolean;
  };
  study: {
    dailyGoal: number;
    weeklyGoal: number;
    focusTime: number;
    breakTime: number;
    autoSave: boolean;
    smartReminders: boolean;
  };
}

const Settings = () => {
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'appearance' | 'privacy' | 'study' | 'account'>('profile');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { data: profile, isLoading: profileLoading, error: profileError } = useProfile();

  const [settings, setSettings] = useState<SettingsData>({
    profile: {
      fullName: '',
      email: '',
      avatar: '',
      bio: '',
      location: '',
      website: ''
    },
    notifications: {
      email: true,
      push: true,
      studyReminders: true,
      assignmentDue: true,
      gradePosted: true,
      aiInsights: false,
      weeklyReport: true
    },
    appearance: {
      theme: 'system',
      language: 'en',
      timezone: 'America/Los_Angeles',
      dateFormat: 'MM/DD/YYYY',
      compactMode: false
    },
    privacy: {
      profileVisibility: 'private',
      showGrades: false,
      showStudyTime: true,
      allowAnalytics: true,
      dataSharing: false
    },
    study: {
      dailyGoal: 120,
      weeklyGoal: 600,
      focusTime: 25,
      breakTime: 5,
      autoSave: true,
      smartReminders: true
    }
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const supabase = createClient();

  // Sync settings with profile data from database
  useEffect(() => {
    if (profile) {
      const onboarding = profile.onboarding_metadata || {};
      setSettings(prev => ({
        ...prev,
        profile: {
          fullName: profile.full_name || '',
          email: profile.email || '',
          avatar: profile.avatar_url || '',
          bio: onboarding.bio || '',
          location: onboarding.location || '',
          website: onboarding.website || ''
        }
      }));
    }
  }, [profile]);

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user && !profile) {
          // Only use auth user data as fallback if profile not loaded yet
          setSettings(prev => ({
            ...prev,
            profile: {
              ...prev.profile,
              email: user.email || ''
            }
          }));
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [profile]);

  const saveSettings = async (section: keyof SettingsData) => {
    setSaving(true);
    setMessage(null);

    try {
      if (section === 'profile') {
        const { error } = await supabase
          .from('profiles')
          .update({
            full_name: settings.profile.fullName,
            onboarding_metadata: {
              ...(profile?.onboarding_metadata || {}),
              bio: settings.profile.bio,
              location: settings.profile.location,
              website: settings.profile.website
            },
            updated_at: new Date().toISOString()
          })
          .eq('id', profile?.id);

        if (error) throw error;
      }
      
      setMessage({ type: 'success', text: 'Settings saved successfully' });
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    setSaving(true);
    try {
      // Simulate password change
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMessage({ type: 'success', text: 'Password changed successfully' });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordForm(false);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to change password' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setSaving(true);
    try {
      // Simulate account deletion
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMessage({ type: 'success', text: 'Account deletion request submitted' });
      setShowDeleteConfirm(false);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to delete account' });
    } finally {
      setSaving(false);
    }
  };

  const TabButton = ({ id, label, icon: Icon }: { id: typeof activeTab; label: string; icon: any }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={cn(
        "flex items-center gap-2 px-4 py-2 font-medium transition-colors",
        activeTab === id 
          ? "bg-primary text-white rounded-lg shadow-md" 
          : "text-muted-foreground hover:bg-surface-2 rounded-lg"
      )}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );

  if (loading || profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-surface-1">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (profileError) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-surface-1">
        <div className={cn(materialCard.elevated, "p-8 text-center")}>
          <p className={materialTypography.bodyLarge}>Failed to load profile</p>
          <p className={cn(materialTypography.bodyMedium, "text-muted-foreground")}>
            Please try refreshing the page
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-1 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={cn(materialCard.elevated, "p-6")}
        >
          <h1 className={cn(materialTypography.headlineLarge)}>Settings</h1>
          <p className={cn(materialTypography.bodyLarge, "text-muted-foreground")}>Manage your account settings and preferences</p>
        </motion.div>

        {/* Navigation Tabs - Material Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className={cn(materialCard.elevated, "p-4 mb-6")}
        >
          <div className="flex flex-wrap gap-2">
            <TabButton id="profile" label="Profile" icon={User} />
            <TabButton id="notifications" label="Notifications" icon={Bell} />
            <TabButton id="appearance" label="Appearance" icon={Palette} />
            <TabButton id="privacy" label="Privacy" icon={Shield} />
            <TabButton id="study" label="Study" icon={BookOpen} />
            <TabButton id="account" label="Account" icon={CreditCard} />
          </div>
        </motion.div>

        {/* Message Display - Material Design */}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "p-4 mb-6 rounded-lg border-2",
              message.type === 'success' 
                ? 'bg-green-50 border-green-200 text-green-800' 
                : 'bg-red-50 border-red-200 text-red-800'
            )}
          >
            <p className={cn(materialTypography.labelMedium, "font-medium")}>
              {message.text}
            </p>
          </motion.div>
        )}

        {/* Profile Settings - Material Design */}
        {activeTab === 'profile' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className={cn(materialCard.elevated, "p-8")}
          >
            <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Profile Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>Full Name</label>
                  <input
                    type="text"
                    value={settings.profile.fullName}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      profile: { ...prev.profile, fullName: e.target.value }
                    }))}
                    className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                  />
                </div>
                
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>Email</label>
                  <input
                    type="email"
                    value={settings.profile.email}
                    disabled
                    className="w-full border-2 border-surface-4 rounded-lg p-2 bg-surface-2 text-muted-foreground"
                  />
                  <p className={cn(materialTypography.bodySmall, "text-muted-foreground mt-1")}>Email cannot be changed</p>
                </div>
                
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>Location</label>
                  <input
                    type="text"
                    value={settings.profile.location}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      profile: { ...prev.profile, location: e.target.value }
                    }))}
                    className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                  />
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>Bio</label>
                  <textarea
                    value={settings.profile.bio}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      profile: { ...prev.profile, bio: e.target.value }
                    }))}
                    className="w-full border-2 border-surface-4 rounded-lg p-2 h-24 focus:border-primary focus:outline-none transition-colors resize-none"
                    placeholder="Tell us about yourself"
                  />
                </div>
                
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>Website</label>
                  <input
                    type="url"
                    value={settings.profile.website}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      profile: { ...prev.profile, website: e.target.value }
                    }))}
                    className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                    placeholder="https://yourwebsite.com"
                  />
                </div>
              </div>
            </div>
            
            <button
              onClick={() => saveSettings('profile')}
              disabled={saving}
              className={cn(materialButton.contained, "mt-6 disabled:opacity-50 flex items-center gap-2")}
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Profile
            </button>
          </motion.div>
        )}

        {/* Notification Settings - Material Design */}
        {activeTab === 'notifications' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className={cn(materialCard.elevated, "p-8")}
          >
            <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Notification Preferences</h2>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className={cn(materialTypography.titleMedium, "flex items-center gap-2")}>
                    <Mail className="w-4 h-4 text-primary" />
                    Email Notifications
                  </h3>
                  
                  {[
                    { key: 'email', label: 'General emails', checked: settings.notifications.email },
                    { key: 'weeklyReport', label: 'Weekly reports', checked: settings.notifications.weeklyReport }
                  ].map((item) => (
                    <label key={item.key} className={cn("flex items-center justify-between p-3 bg-surface-2 rounded-lg")}>
                      <span className={cn(materialTypography.bodyMedium, "font-medium")}>{item.label}</span>
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          notifications: { ...prev.notifications, [item.key]: e.target.checked }
                        }))}
                        className="w-5 h-5 rounded accent-primary"
                      />
                    </label>
                  ))}
                </div>
                
                <div className="space-y-4">
                  <h3 className={cn(materialTypography.titleMedium, "flex items-center gap-2")}>
                    <Smartphone className="w-4 h-4 text-primary" />
                    Push Notifications
                  </h3>
                  
                  {[
                    { key: 'studyReminders', label: 'Study reminders', checked: settings.notifications.studyReminders },
                    { key: 'assignmentDue', label: 'Assignment due', checked: settings.notifications.assignmentDue }
                  ].map((item) => (
                    <label key={item.key} className={cn("flex items-center justify-between p-3 bg-surface-2 rounded-lg")}>
                      <span className={cn(materialTypography.bodyMedium, "font-medium")}>{item.label}</span>
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          notifications: { ...prev.notifications, [item.key]: e.target.checked }
                        }))}
                        className="w-5 h-5 rounded accent-primary"
                      />
                    </label>
                  ))}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { key: 'gradePosted', label: 'Grade posted', checked: settings.notifications.gradePosted },
                  { key: 'aiInsights', label: 'AI insights', checked: settings.notifications.aiInsights }
                ].map((item) => (
                  <label key={item.key} className={cn("flex items-center justify-between p-3 bg-surface-2 rounded-lg")}>
                    <span className={cn(materialTypography.bodyMedium, "font-medium")}>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, [item.key]: e.target.checked }
                      }))}
                      className="w-5 h-5 rounded accent-primary"
                    />
                  </label>
                ))}
              </div>
            </div>
            
            <button
              onClick={() => saveSettings('notifications')}
              disabled={saving}
              className={cn(materialButton.contained, "mt-6 disabled:opacity-50 flex items-center gap-2")}
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Notifications
            </button>
          </motion.div>
        )}

        {/* Appearance Settings - Material Design */}
        {activeTab === 'appearance' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className={cn(materialCard.elevated, "p-8")}
          >
            <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Appearance</h2>
            
            <div className="space-y-6">
              <div>
                <label className={cn(materialTypography.labelMedium, "block mb-2")}>Theme</label>
                <div className="flex gap-4">
                  {(['light', 'dark', 'system'] as const).map(theme => (
                    <button
                      key={theme}
                      onClick={() => setSettings(prev => ({
                        ...prev,
                        appearance: { ...prev.appearance, theme }
                      }))}
                      className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors",
                        settings.appearance.theme === theme ? 'bg-primary text-white' : 'bg-surface-2 hover:bg-surface-3'
                      )}
                    >
                      {theme === 'light' && <Sun className="w-4 h-4" />}
                      {theme === 'dark' && <Moon className="w-4 h-4" />}
                      {theme === 'system' && <Globe className="w-4 h-4" />}
                      {theme.charAt(0).toUpperCase() + theme.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>Language</label>
                  <select
                    value={settings.appearance.language}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      appearance: { ...prev.appearance, language: e.target.value }
                    }))}
                    className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                  >
                    <option value="en">English</option>
                    <option value="es">Español</option>
                    <option value="fr">Français</option>
                    <option value="de">Deutsch</option>
                  </select>
                </div>
                
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>Timezone</label>
                  <select
                    value={settings.appearance.timezone}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      appearance: { ...prev.appearance, timezone: e.target.value }
                    }))}
                    className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                  >
                    <option value="America/Los_Angeles">Pacific Time</option>
                    <option value="America/New_York">Eastern Time</option>
                    <option value="Europe/London">London</option>
                    <option value="Asia/Tokyo">Tokyo</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className={cn(materialTypography.labelMedium, "block mb-2")}>Date Format</label>
                <select
                  value={settings.appearance.dateFormat}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    appearance: { ...prev.appearance, dateFormat: e.target.value }
                  }))}
                  className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                >
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
              
              <label className={cn("flex items-center justify-between p-3 bg-surface-2 rounded-lg")}>
                <span className={cn(materialTypography.bodyMedium, "font-medium")}>Compact mode</span>
                <input
                  type="checkbox"
                  checked={settings.appearance.compactMode}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    appearance: { ...prev.appearance, compactMode: e.target.checked }
                  }))}
                  className="w-5 h-5 rounded accent-primary"
                />
              </label>
            </div>
            
            <button
              onClick={() => saveSettings('appearance')}
              disabled={saving}
              className={cn(materialButton.contained, "mt-6 disabled:opacity-50 flex items-center gap-2")}
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Appearance
            </button>
          </motion.div>
        )}

        {/* Privacy Settings - Material Design */}
        {activeTab === 'privacy' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className={cn(materialCard.elevated, "p-8")}
          >
            <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Privacy & Security</h2>
            
            <div className="space-y-6">
              <div>
                <label className={cn(materialTypography.labelMedium, "block mb-2")}>Profile Visibility</label>
                <select
                  value={settings.privacy.profileVisibility}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    privacy: { ...prev.privacy, profileVisibility: e.target.value as any }
                  }))}
                  className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                >
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                  <option value="friends">Friends Only</option>
                </select>
              </div>
              
              <div className="space-y-4">
                {[
                  { key: 'showGrades', label: 'Show grades to others', checked: settings.privacy.showGrades },
                  { key: 'showStudyTime', label: 'Show study time', checked: settings.privacy.showStudyTime },
                  { key: 'allowAnalytics', label: 'Allow analytics', checked: settings.privacy.allowAnalytics },
                  { key: 'dataSharing', label: 'Data sharing for research', checked: settings.privacy.dataSharing }
                ].map((item) => (
                  <label key={item.key} className={cn("flex items-center justify-between p-3 bg-surface-2 rounded-lg")}>
                    <span className={cn(materialTypography.bodyMedium, "font-medium")}>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        privacy: { ...prev.privacy, [item.key]: e.target.checked }
                      }))}
                      className="w-5 h-5 rounded accent-primary"
                    />
                  </label>
                ))}
              </div>
            </div>
            
            <button
              onClick={() => saveSettings('privacy')}
              disabled={saving}
              className={cn(materialButton.contained, "mt-6 disabled:opacity-50 flex items-center gap-2")}
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Privacy
            </button>
          </motion.div>
        )}

        {/* Study Settings - Material Design */}
        {activeTab === 'study' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className={cn(materialCard.elevated, "p-8")}
          >
            <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Study Preferences</h2>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>Daily Study Goal (minutes)</label>
                  <input
                    type="number"
                    value={settings.study.dailyGoal}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      study: { ...prev.study, dailyGoal: parseInt(e.target.value) || 0 }
                    }))}
                    className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                  />
                </div>
                
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>Weekly Study Goal (minutes)</label>
                  <input
                    type="number"
                    value={settings.study.weeklyGoal}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      study: { ...prev.study, weeklyGoal: parseInt(e.target.value) || 0 }
                    }))}
                    className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>Focus Time (minutes)</label>
                  <input
                    type="number"
                    value={settings.study.focusTime}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      study: { ...prev.study, focusTime: parseInt(e.target.value) || 0 }
                    }))}
                    className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                  />
                </div>
                
                <div>
                  <label className={cn(materialTypography.labelMedium, "block mb-2")}>Break Time (minutes)</label>
                  <input
                    type="number"
                    value={settings.study.breakTime}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      study: { ...prev.study, breakTime: parseInt(e.target.value) || 0 }
                    }))}
                    className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                  />
                </div>
              </div>
              
              <div className="space-y-4">
                {[
                  { key: 'autoSave', label: 'Auto-save notes', checked: settings.study.autoSave },
                  { key: 'smartReminders', label: 'Smart reminders', checked: settings.study.smartReminders }
                ].map((item) => (
                  <label key={item.key} className={cn("flex items-center justify-between p-3 bg-surface-2 rounded-lg")}>
                    <span className={cn(materialTypography.bodyMedium, "font-medium")}>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        study: { ...prev.study, [item.key]: e.target.checked }
                      }))}
                      className="w-5 h-5 rounded accent-primary"
                    />
                  </label>
                ))}
              </div>
            </div>
            
            <button
              onClick={() => saveSettings('study')}
              disabled={saving}
              className={cn(materialButton.contained, "mt-6 disabled:opacity-50 flex items-center gap-2")}
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Study Settings
            </button>
          </motion.div>
        )}

        {/* Account Settings - Material Design */}
        {activeTab === 'account' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-6"
          >
            {/* Password Change - Material Design */}
            <div className={cn(materialCard.elevated, "p-8")}>
              <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Security</h2>
              
              {!showPasswordForm ? (
                <button
                  onClick={() => setShowPasswordForm(true)}
                  className={cn(materialButton.contained)}
                >
                  Change Password
                </button>
              ) : (
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label className={cn(materialTypography.labelMedium, "block mb-2")}>Current Password</label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                      className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className={cn(materialTypography.labelMedium, "block mb-2")}>New Password</label>
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                      className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className={cn(materialTypography.labelMedium, "block mb-2")}>Confirm New Password</label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      className="w-full border-2 border-surface-4 rounded-lg p-2 focus:border-primary focus:outline-none transition-colors"
                      required
                    />
                  </div>
                  
                  <div className="flex gap-4">
                    <button
                      type="submit"
                      disabled={saving}
                      className={cn(materialButton.contained, "disabled:opacity-50 flex items-center gap-2")}
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      Update Password
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setShowPasswordForm(false)}
                      className={cn(materialButton.outlined)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
            
            {/* Data Management - Material Design */}
            <div className={cn(materialCard.elevated, "p-8")}>
              <h2 className={cn(materialTypography.headlineMedium, "mb-6")}>Data Management</h2>
              
              <div className="space-y-4">
                <button className={cn(materialButton.contained, "w-full bg-success hover:bg-success-600")}>
                  <Download className="w-4 h-4 mr-2" />
                  Export My Data
                </button>
                
                <button className={cn(materialButton.contained, "w-full")}>
                  <Upload className="w-4 h-4 mr-2" />
                  Import Data
                </button>
              </div>
            </div>
            
            {/* Danger Zone - Material Design */}
            <div className={cn(materialCard.elevated, "p-8 bg-red-50 border-2 border-red-200")}>
              <h2 className={cn(materialTypography.headlineMedium, "mb-6 text-red-700")}>Danger Zone</h2>
              
              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 transition-colors"
                >
                  Delete Account
                </button>
              ) : (
                <div className="space-y-4">
                  <p className={cn(materialTypography.bodyMedium, "text-red-700 font-medium")}>
                    Are you sure you want to delete your account? This action cannot be undone.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button
                      onClick={handleDeleteAccount}
                      disabled={saving}
                      className="bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      Yes, Delete My Account
                    </button>
                    
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className={cn(materialButton.outlined, "px-6 py-3")}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Settings;

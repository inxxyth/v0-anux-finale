'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '../../../lib/supabase/client';
import { cn } from "@/lib/utils";

// Exact neobrutalist design constants from existing codebase
const neo = "border-[3px] border-foreground bg-background shadow-[4px_4px_0px_0px_#000000]"
const neoSm = "border-2 border-foreground shadow-[3px_3px_0_0_#000000]"
const neoCard = "border-[3px] border-foreground bg-background shadow-[6px_6px_0px_0px_#000000]"
const neoBtn = "border-[3px] border-foreground font-bold shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"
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

  const [settings, setSettings] = useState<SettingsData>({
    profile: {
      fullName: 'Alex Johnson',
      email: 'alex.johnson@example.com',
      avatar: '',
      bio: 'Passionate learner exploring mathematics and physics',
      location: 'San Francisco, CA',
      website: 'https://alexjohnson.dev'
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

  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setSettings(prev => ({
            ...prev,
            profile: {
              ...prev.profile,
              email: user.email || '',
              fullName: user.user_metadata?.full_name || prev.profile.fullName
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
  }, []);

  const saveSettings = async (section: keyof SettingsData) => {
    setSaving(true);
    setMessage(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMessage({ type: 'success', text: 'Settings saved successfully' });
    } catch (error) {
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
        "flex items-center gap-2 px-4 py-2 font-bold border-[3px] border-foreground transition-colors",
        activeTab === id 
          ? "bg-primary text-primary-foreground shadow-[2px_2px_0px_0px_#000000]" 
          : "bg-background hover:bg-secondary shadow-[4px_4px_0px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"
      )}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className={cn(neoCard, "p-6")}>
          <h1 className="text-3xl font-black">Settings</h1>
          <p className="text-muted-foreground">Manage your account settings and preferences</p>
        </div>

        {/* Navigation Tabs */}
        <div className={cn(neoCard, "p-4 mb-6")}>
          <div className="flex flex-wrap gap-2">
            <TabButton id="profile" label="Profile" icon={User} />
            <TabButton id="notifications" label="Notifications" icon={Bell} />
            <TabButton id="appearance" label="Appearance" icon={Palette} />
            <TabButton id="privacy" label="Privacy" icon={Shield} />
            <TabButton id="study" label="Study" icon={BookOpen} />
            <TabButton id="account" label="Account" icon={CreditCard} />
          </div>
        </div>

        {/* Message Display */}
        {message && (
          <div className={`border-4 border-black p-4 mb-6 ${
            message.type === 'success' ? 'bg-green-100' : 'bg-red-100'
          }`}>
            <p className={`font-bold ${message.type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
              {message.text}
            </p>
          </div>
        )}

        {/* Profile Settings */}
        {activeTab === 'profile' && (
          <div className={cn(neoCard, "p-8")}>
            <h2 className="text-2xl font-black mb-6">Profile Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block font-bold mb-2">Full Name</label>
                  <input
                    type="text"
                    value={settings.profile.fullName}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      profile: { ...prev.profile, fullName: e.target.value }
                    }))}
                    className={cn("w-full", neoSm, "p-2")}
                  />
                </div>
                
                <div>
                  <label className="block font-bold mb-2">Email</label>
                  <input
                    type="email"
                    value={settings.profile.email}
                    disabled
                    className="w-full border-2 border-black p-2 bg-gray-100"
                  />
                  <p className="text-sm text-gray-600 mt-1">Email cannot be changed</p>
                </div>
                
                <div>
                  <label className="block font-bold mb-2">Location</label>
                  <input
                    type="text"
                    value={settings.profile.location}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      profile: { ...prev.profile, location: e.target.value }
                    }))}
                    className="w-full border-2 border-black p-2"
                  />
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block font-bold mb-2">Bio</label>
                  <textarea
                    value={settings.profile.bio}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      profile: { ...prev.profile, bio: e.target.value }
                    }))}
                    className="w-full border-2 border-black p-2 h-24"
                    placeholder="Tell us about yourself"
                  />
                </div>
                
                <div>
                  <label className="block font-bold mb-2">Website</label>
                  <input
                    type="url"
                    value={settings.profile.website}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      profile: { ...prev.profile, website: e.target.value }
                    }))}
                    className="w-full border-2 border-black p-2"
                    placeholder="https://yourwebsite.com"
                  />
                </div>
              </div>
            </div>
            
            <button
              onClick={() => saveSettings('profile')}
              disabled={saving}
              className={cn(neoBtn, "mt-6 disabled:opacity-50 flex items-center gap-2")}
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Profile
            </button>
          </div>
        )}

        {/* Notification Settings */}
        {activeTab === 'notifications' && (
          <div className={cn(neoCard, "p-8")}>
            <h2 className="text-2xl font-black mb-6">Notification Preferences</h2>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email Notifications
                  </h3>
                  
                  <label className={cn("flex items-center justify-between p-3 bg-secondary/40", neoSm)}>
                    <span className="font-semibold">General emails</span>
                    <input
                      type="checkbox"
                      checked={settings.notifications.email}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, email: e.target.checked }
                      }))}
                      className="w-6 h-6"
                    />
                  </label>
                  
                  <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
                    <span className="font-semibold">Weekly reports</span>
                    <input
                      type="checkbox"
                      checked={settings.notifications.weeklyReport}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, weeklyReport: e.target.checked }
                      }))}
                      className="w-6 h-6"
                    />
                  </label>
                </div>
                
                <div className="space-y-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <Smartphone className="w-4 h-4" />
                    Push Notifications
                  </h3>
                  
                  <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
                    <span className="font-semibold">Study reminders</span>
                    <input
                      type="checkbox"
                      checked={settings.notifications.studyReminders}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, studyReminders: e.target.checked }
                      }))}
                      className="w-6 h-6"
                    />
                  </label>
                  
                  <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
                    <span className="font-semibold">Assignment due</span>
                    <input
                      type="checkbox"
                      checked={settings.notifications.assignmentDue}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        notifications: { ...prev.notifications, assignmentDue: e.target.checked }
                      }))}
                      className="w-6 h-6"
                    />
                  </label>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
                  <span className="font-semibold">Grade posted</span>
                  <input
                    type="checkbox"
                    checked={settings.notifications.gradePosted}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      notifications: { ...prev.notifications, gradePosted: e.target.checked }
                    }))}
                    className="w-6 h-6"
                  />
                </label>
                
                <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
                  <span className="font-semibold">AI insights</span>
                  <input
                    type="checkbox"
                    checked={settings.notifications.aiInsights}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      notifications: { ...prev.notifications, aiInsights: e.target.checked }
                    }))}
                    className="w-6 h-6"
                  />
                </label>
              </div>
            </div>
            
            <button
              onClick={() => saveSettings('notifications')}
              disabled={saving}
              className="mt-6 bg-blue-600 text-white border-4 border-black px-6 py-3 font-bold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Notifications
            </button>
          </div>
        )}

        {/* Appearance Settings */}
        {activeTab === 'appearance' && (
          <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h2 className="text-2xl font-bold mb-6">Appearance</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block font-bold mb-2">Theme</label>
                <div className="flex gap-4">
                  {(['light', 'dark', 'system'] as const).map(theme => (
                    <button
                      key={theme}
                      onClick={() => setSettings(prev => ({
                        ...prev,
                        appearance: { ...prev.appearance, theme }
                      }))}
                      className={`flex items-center gap-2 px-4 py-2 border-2 border-black font-bold ${
                        settings.appearance.theme === theme ? 'bg-blue-600 text-white' : 'bg-white'
                      }`}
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
                  <label className="block font-bold mb-2">Language</label>
                  <select
                    value={settings.appearance.language}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      appearance: { ...prev.appearance, language: e.target.value }
                    }))}
                    className="w-full border-2 border-black p-2"
                  >
                    <option value="en">English</option>
                    <option value="es">Español</option>
                    <option value="fr">Français</option>
                    <option value="de">Deutsch</option>
                  </select>
                </div>
                
                <div>
                  <label className="block font-bold mb-2">Timezone</label>
                  <select
                    value={settings.appearance.timezone}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      appearance: { ...prev.appearance, timezone: e.target.value }
                    }))}
                    className="w-full border-2 border-black p-2"
                  >
                    <option value="America/Los_Angeles">Pacific Time</option>
                    <option value="America/New_York">Eastern Time</option>
                    <option value="Europe/London">London</option>
                    <option value="Asia/Tokyo">Tokyo</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block font-bold mb-2">Date Format</label>
                <select
                  value={settings.appearance.dateFormat}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    appearance: { ...prev.appearance, dateFormat: e.target.value }
                  }))}
                  className="w-full border-2 border-black p-2"
                >
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
              
              <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
                <span className="font-semibold">Compact mode</span>
                <input
                  type="checkbox"
                  checked={settings.appearance.compactMode}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    appearance: { ...prev.appearance, compactMode: e.target.checked }
                  }))}
                  className="w-6 h-6"
                />
              </label>
            </div>
            
            <button
              onClick={() => saveSettings('appearance')}
              disabled={saving}
              className="mt-6 bg-blue-600 text-white border-4 border-black px-6 py-3 font-bold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Appearance
            </button>
          </div>
        )}

        {/* Privacy Settings */}
        {activeTab === 'privacy' && (
          <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h2 className="text-2xl font-bold mb-6">Privacy & Security</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block font-bold mb-2">Profile Visibility</label>
                <select
                  value={settings.privacy.profileVisibility}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    privacy: { ...prev.privacy, profileVisibility: e.target.value as any }
                  }))}
                  className="w-full border-2 border-black p-2"
                >
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                  <option value="friends">Friends Only</option>
                </select>
              </div>
              
              <div className="space-y-4">
                <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
                  <span className="font-semibold">Show grades to others</span>
                  <input
                    type="checkbox"
                    checked={settings.privacy.showGrades}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      privacy: { ...prev.privacy, showGrades: e.target.checked }
                    }))}
                    className="w-6 h-6"
                  />
                </label>
                
                <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
                  <span className="font-semibold">Show study time</span>
                  <input
                    type="checkbox"
                    checked={settings.privacy.showStudyTime}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      privacy: { ...prev.privacy, showStudyTime: e.target.checked }
                    }))}
                    className="w-6 h-6"
                  />
                </label>
                
                <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
                  <span className="font-semibold">Allow analytics</span>
                  <input
                    type="checkbox"
                    checked={settings.privacy.allowAnalytics}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      privacy: { ...prev.privacy, allowAnalytics: e.target.checked }
                    }))}
                    className="w-6 h-6"
                  />
                </label>
                
                <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
                  <span className="font-semibold">Data sharing for research</span>
                  <input
                    type="checkbox"
                    checked={settings.privacy.dataSharing}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      privacy: { ...prev.privacy, dataSharing: e.target.checked }
                    }))}
                    className="w-6 h-6"
                  />
                </label>
              </div>
            </div>
            
            <button
              onClick={() => saveSettings('privacy')}
              disabled={saving}
              className="mt-6 bg-blue-600 text-white border-4 border-black px-6 py-3 font-bold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Privacy
            </button>
          </div>
        )}

        {/* Study Settings */}
        {activeTab === 'study' && (
          <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h2 className="text-2xl font-bold mb-6">Study Preferences</h2>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-bold mb-2">Daily Study Goal (minutes)</label>
                  <input
                    type="number"
                    value={settings.study.dailyGoal}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      study: { ...prev.study, dailyGoal: parseInt(e.target.value) || 0 }
                    }))}
                    className="w-full border-2 border-black p-2"
                  />
                </div>
                
                <div>
                  <label className="block font-bold mb-2">Weekly Study Goal (minutes)</label>
                  <input
                    type="number"
                    value={settings.study.weeklyGoal}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      study: { ...prev.study, weeklyGoal: parseInt(e.target.value) || 0 }
                    }))}
                    className="w-full border-2 border-black p-2"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-bold mb-2">Focus Time (minutes)</label>
                  <input
                    type="number"
                    value={settings.study.focusTime}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      study: { ...prev.study, focusTime: parseInt(e.target.value) || 0 }
                    }))}
                    className="w-full border-2 border-black p-2"
                  />
                </div>
                
                <div>
                  <label className="block font-bold mb-2">Break Time (minutes)</label>
                  <input
                    type="number"
                    value={settings.study.breakTime}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      study: { ...prev.study, breakTime: parseInt(e.target.value) || 0 }
                    }))}
                    className="w-full border-2 border-black p-2"
                  />
                </div>
              </div>
              
              <div className="space-y-4">
                <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
                  <span className="font-semibold">Auto-save notes</span>
                  <input
                    type="checkbox"
                    checked={settings.study.autoSave}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      study: { ...prev.study, autoSave: e.target.checked }
                    }))}
                    className="w-6 h-6"
                  />
                </label>
                
                <label className="flex items-center justify-between p-3 bg-gray-50 border-2 border-black">
                  <span className="font-semibold">Smart reminders</span>
                  <input
                    type="checkbox"
                    checked={settings.study.smartReminders}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      study: { ...prev.study, smartReminders: e.target.checked }
                    }))}
                    className="w-6 h-6"
                  />
                </label>
              </div>
            </div>
            
            <button
              onClick={() => saveSettings('study')}
              disabled={saving}
              className="mt-6 bg-blue-600 text-white border-4 border-black px-6 py-3 font-bold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Study Settings
            </button>
          </div>
        )}

        {/* Account Settings */}
        {activeTab === 'account' && (
          <div className="space-y-6">
            {/* Password Change */}
            <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <h2 className="text-2xl font-bold mb-6">Security</h2>
              
              {!showPasswordForm ? (
                <button
                  onClick={() => setShowPasswordForm(true)}
                  className="bg-blue-600 text-white border-4 border-black px-6 py-3 font-bold hover:bg-blue-700"
                >
                  Change Password
                </button>
              ) : (
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label className="block font-bold mb-2">Current Password</label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                      className="w-full border-2 border-black p-2"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block font-bold mb-2">New Password</label>
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                      className="w-full border-2 border-black p-2"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block font-bold mb-2">Confirm New Password</label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      className="w-full border-2 border-black p-2"
                      required
                    />
                  </div>
                  
                  <div className="flex gap-4">
                    <button
                      type="submit"
                      disabled={saving}
                      className="bg-blue-600 text-white border-4 border-black px-6 py-3 font-bold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      Update Password
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setShowPasswordForm(false)}
                      className="bg-gray-200 border-4 border-black px-6 py-3 font-bold hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
            
            {/* Data Management */}
            <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <h2 className="text-2xl font-bold mb-6">Data Management</h2>
              
              <div className="space-y-4">
                <button className="w-full bg-green-600 text-white border-4 border-black px-6 py-3 font-bold hover:bg-green-700 flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" />
                  Export My Data
                </button>
                
                <button className="w-full bg-blue-600 text-white border-4 border-black px-6 py-3 font-bold hover:bg-blue-700 flex items-center justify-center gap-2">
                  <Upload className="w-4 h-4" />
                  Import Data
                </button>
              </div>
            </div>
            
            {/* Danger Zone */}
            <div className="bg-red-100 border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <h2 className="text-2xl font-bold mb-6 text-red-800">Danger Zone</h2>
              
              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="bg-red-600 text-white border-4 border-black px-6 py-3 font-bold hover:bg-red-700"
                >
                  Delete Account
                </button>
              ) : (
                <div className="space-y-4">
                  <p className="text-red-800 font-bold">
                    Are you sure you want to delete your account? This action cannot be undone.
                  </p>
                  
                  <div className="flex gap-4">
                    <button
                      onClick={handleDeleteAccount}
                      disabled={saving}
                      className="bg-red-600 text-white border-4 border-black px-6 py-3 font-bold hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      Yes, Delete My Account
                    </button>
                    
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="bg-gray-200 border-4 border-black px-6 py-3 font-bold hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;

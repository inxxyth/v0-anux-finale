import React from 'react';
import loadingSkeleton from './LoadingSkeleton';
import { useSupabase } from '../supabaseClient';
import { ClassesEnrolled, TasksDue, StudyHours, AIConversations } from './StatCards';
import DueSoon from './DueSoon';
import RecentClasses from './RecentClasses';
import ContinueLearning from './ContinueLearning';
import TodayFocus from './TodayFocus';
import AIInsight from './AIInsight';
import WeeklyProgress from './WeeklyProgress';
import QuickActions from './QuickActions';
import GettingStarted from './GettingStarted';

const Dashboard = () => {
    const { data: dashboardData, loading } = useSupabase('dashboard');

    if (loading) return <loadingSkeleton />;

    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', border: '5px solid #2563eb', padding: '20px' }}>
            <div style={{ flex: 1 }}>
                <h2>Personalized Greeting 😊</h2>
                <h3>Curriculum: {/* curriculum data */} | Grade: {/* grade badge */}</h3>
                <DueSoon />
                <RecentClasses />
                <ContinueLearning />
            </div>
            <div style={{ flex: 1 }}>
                <TodayFocus />
                <AIInsight />
                <WeeklyProgress />
                <QuickActions />
                <GettingStarted />
            </div>
        </div>
    );
};

export default Dashboard;
'use client';

import React, { useState } from 'react';
import { Calendar, Plus, Clock, BookOpen, Target, TrendingUp, CheckCircle, AlertCircle, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { createClient } from '../../../lib/supabase/client';

interface Task {
  id: string;
  title: string;
  description: string;
  subject: string;
  dueDate: string;
  dueTime: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in-progress' | 'completed';
  estimatedDuration: number;
  tags: string[];
  recurring?: boolean;
  recurringPattern?: string;
}

interface StudySession {
  id: string;
  title: string;
  subject: string;
  date: string;
  startTime: string;
  endTime: string;
  location?: string;
  type: 'study' | 'review' | 'exam' | 'assignment';
  completed: boolean;
}

const Planner = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('week');
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: '1',
      title: 'Complete Calculus Assignment',
      description: 'Chapter 5 problems 1-20',
      subject: 'Mathematics',
      dueDate: '2024-04-20',
      dueTime: '2:00 PM',
      priority: 'high',
      status: 'in-progress',
      estimatedDuration: 120,
      tags: ['assignment', 'calculus']
    },
    {
      id: '2',
      title: 'Physics Lab Report',
      description: 'Write up experiment results',
      subject: 'Physics',
      dueDate: '2024-04-22',
      dueTime: '5:00 PM',
      priority: 'medium',
      status: 'pending',
      estimatedDuration: 90,
      tags: ['lab', 'report']
    },
    {
      id: '3',
      title: 'Literature Essay Draft',
      description: 'First draft of poetry analysis essay',
      subject: 'Literature',
      dueDate: '2024-04-25',
      dueTime: '11:59 PM',
      priority: 'medium',
      status: 'pending',
      estimatedDuration: 150,
      tags: ['essay', 'writing']
    },
    {
      id: '4',
      title: 'Chemistry Chapter Review',
      description: 'Review organic chemistry concepts',
      subject: 'Chemistry',
      dueDate: '2024-04-18',
      dueTime: '3:00 PM',
      priority: 'low',
      status: 'completed',
      estimatedDuration: 60,
      tags: ['review', 'study']
    }
  ]);

  const [studySessions, setStudySessions] = useState<StudySession[]>([
    {
      id: '1',
      title: 'Math Study Session',
      subject: 'Mathematics',
      date: '2024-04-19',
      startTime: '2:00 PM',
      endTime: '4:00 PM',
      location: 'Library',
      type: 'study',
      completed: false
    },
    {
      id: '2',
      title: 'Physics Review',
      subject: 'Physics',
      date: '2024-04-20',
      startTime: '10:00 AM',
      endTime: '11:30 AM',
      type: 'review',
      completed: true
    },
    {
      id: '3',
      title: 'Literature Discussion',
      subject: 'Literature',
      date: '2024-04-21',
      startTime: '1:00 PM',
      endTime: '2:30 PM',
      type: 'study',
      completed: false
    }
  ]);

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'in-progress' | 'completed'>('all');
  const [filterPriority, setFilterPriority] = useState<'all' | 'low' | 'medium' | 'high'>('all');

  const supabase = createClient();

  const getPriorityColor = (priority: string) => {
    const colors = {
      low: 'bg-green-400',
      medium: 'bg-yellow-400',
      high: 'bg-red-400'
    };
    return colors[priority as keyof typeof colors];
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'in-progress': return <Clock className="w-4 h-4 text-blue-600" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-600" />;
    }
  };

  const getSessionTypeColor = (type: string) => {
    const colors = {
      study: 'bg-blue-400',
      review: 'bg-purple-400',
      exam: 'bg-red-400',
      assignment: 'bg-green-400'
    };
    return colors[type as keyof typeof colors];
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  const getWeekDays = (date: Date) => {
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day;
    startOfWeek.setDate(diff);
    
    const week = [];
    for (let i = 0; i < 7; i++) {
      week.push(new Date(startOfWeek));
      startOfWeek.setDate(startOfWeek.getDate() + 1);
    }
    return week;
  };

  const getTasksForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return tasks.filter(task => task.dueDate === dateStr);
  };

  const getSessionsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return studySessions.filter(session => session.date === dateStr);
  };

  const filteredTasks = tasks.filter(task => {
    if (filterStatus !== 'all' && task.status !== filterStatus) return false;
    if (filterPriority !== 'all' && task.priority !== filterPriority) return false;
    return true;
  });

  const TaskCard = ({ task }: { task: Task }) => (
    <div className="bg-white border-4 border-black rounded-none p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          {getStatusIcon(task.status)}
          <h3 className="font-bold">{task.title}</h3>
        </div>
        <span className={`${getPriorityColor(task.priority)} border-2 border-black px-2 py-1 text-xs font-bold`}>
          {task.priority}
        </span>
      </div>
      
      <p className="text-gray-600 text-sm mb-3">{task.description}</p>
      
      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4" />
          <span>{task.subject}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>{task.dueDate} at {task.dueTime}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4" />
          <span>{task.estimatedDuration} minutes</span>
        </div>
      </div>
      
      <div className="flex gap-2 mt-3">
        {task.tags.map(tag => (
          <span key={tag} className="bg-gray-200 border-2 border-black px-2 py-1 text-xs font-bold">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-white border-4 border-black rounded-none p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Study Planner</h1>
              <p className="text-gray-600">Organize your study schedule and track progress</p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setShowSessionModal(true)}
                className="bg-green-600 text-white border-4 border-black px-6 py-2 font-bold hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                Schedule Session
              </button>
              <button
                onClick={() => setShowTaskModal(true)}
                className="bg-blue-600 text-white border-4 border-black px-6 py-2 font-bold hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Task
              </button>
            </div>
          </div>
        </div>

        {/* View Controls */}
        <div className="bg-white border-4 border-black rounded-none p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('month')}
                className={`px-4 py-2 font-bold border-4 border-black transition-colors ${
                  viewMode === 'month' ? 'bg-blue-600 text-white' : 'bg-white hover:bg-gray-100'
                }`}
              >
                Month
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`px-4 py-2 font-bold border-4 border-black transition-colors ${
                  viewMode === 'week' ? 'bg-blue-600 text-white' : 'bg-white hover:bg-gray-100'
                }`}
              >
                Week
              </button>
              <button
                onClick={() => setViewMode('day')}
                className={`px-4 py-2 font-bold border-4 border-black transition-colors ${
                  viewMode === 'day' ? 'bg-blue-600 text-white' : 'bg-white hover:bg-gray-100'
                }`}
              >
                Day
              </button>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  const newDate = new Date(currentDate);
                  if (viewMode === 'month') newDate.setMonth(newDate.getMonth() - 1);
                  else if (viewMode === 'week') newDate.setDate(newDate.getDate() - 7);
                  else newDate.setDate(newDate.getDate() - 1);
                  setCurrentDate(newDate);
                }}
                className="bg-gray-200 border-4 border-black px-3 py-2 font-bold hover:bg-gray-300"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <span className="font-bold text-lg">
                {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              
              <button
                onClick={() => {
                  const newDate = new Date(currentDate);
                  if (viewMode === 'month') newDate.setMonth(newDate.getMonth() + 1);
                  else if (viewMode === 'week') newDate.setDate(newDate.getDate() + 7);
                  else newDate.setDate(newDate.getDate() + 1);
                  setCurrentDate(newDate);
                }}
                className="bg-gray-200 border-4 border-black px-3 py-2 font-bold hover:bg-gray-300"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Calendar View */}
        <div className="bg-white border-4 border-black rounded-none p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          {viewMode === 'month' && (
            <div>
              <div className="grid grid-cols-7 gap-2 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center font-bold border-2 border-black p-2">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {getDaysInMonth(currentDate).map((day, index) => (
                  <div
                    key={index}
                    className={`border-2 border-black p-2 min-h-24 ${
                      day ? 'bg-white hover:bg-gray-50' : 'bg-gray-100'
                    }`}
                  >
                    {day && (
                      <>
                        <div className="font-bold mb-1">{day}</div>
                        <div className="space-y-1">
                          {getTasksForDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day)).slice(0, 2).map(task => (
                            <div
                              key={task.id}
                              className={`text-xs p-1 border border-black ${getPriorityColor(task.priority)}`}
                            >
                              {task.title.substring(0, 10)}...
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {viewMode === 'week' && (
            <div>
              <div className="grid grid-cols-8 gap-2">
                <div className="font-bold border-2 border-black p-2">Time</div>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center font-bold border-2 border-black p-2">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-8 gap-2">
                {['8AM', '10AM', '12PM', '2PM', '4PM', '6PM', '8PM'].map(time => (
                  <React.Fragment key={time}>
                    <div className="font-semibold border-2 border-black p-2 text-sm">{time}</div>
                    {getWeekDays(currentDate).map((date, index) => (
                      <div key={index} className="border-2 border-black p-2 min-h-16">
                        {getSessionsForDate(date).map(session => (
                          <div
                            key={session.id}
                            className={`text-xs p-1 border border-black mb-1 ${getSessionTypeColor(session.type)}`}
                          >
                            {session.title}
                          </div>
                        ))}
                      </div>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
          
          {viewMode === 'day' && (
            <div>
              <h3 className="text-xl font-bold mb-4">
                {currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </h3>
              <div className="space-y-4">
                {getSessionsForDate(currentDate).map(session => (
                  <div key={session.id} className="bg-gray-50 border-4 border-black p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold">{session.title}</h4>
                        <p className="text-gray-600">{session.subject}</p>
                        <p className="text-sm">{session.startTime} - {session.endTime}</p>
                        {session.location && <p className="text-sm">Location: {session.location}</p>}
                      </div>
                      <span className={`${getSessionTypeColor(session.type)} border-2 border-black px-2 py-1 text-xs font-bold`}>
                        {session.type}
                      </span>
                    </div>
                  </div>
                ))}
                {getSessionsForDate(currentDate).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No study sessions scheduled for today
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Tasks Section */}
        <div className="bg-white border-4 border-black rounded-none p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Tasks</h2>
            <div className="flex gap-4">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="border-2 border-black p-2 font-semibold"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value as any)}
                className="border-2 border-black p-2 font-semibold"
              >
                <option value="all">All Priority</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTasks.map(task => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-100 border-4 border-black p-4 text-center">
            <div className="text-3xl font-bold">{tasks.filter(t => t.status === 'pending').length}</div>
            <div className="text-sm font-semibold">Pending Tasks</div>
          </div>
          <div className="bg-green-100 border-4 border-black p-4 text-center">
            <div className="text-3xl font-bold">{tasks.filter(t => t.status === 'completed').length}</div>
            <div className="text-sm font-semibold">Completed</div>
          </div>
          <div className="bg-purple-100 border-4 border-black p-4 text-center">
            <div className="text-3xl font-bold">{studySessions.filter(s => !s.completed).length}</div>
            <div className="text-sm font-semibold">Upcoming Sessions</div>
          </div>
          <div className="bg-yellow-100 border-4 border-black p-4 text-center">
            <div className="text-3xl font-bold">{tasks.filter(t => t.priority === 'high').length}</div>
            <div className="text-sm font-semibold">High Priority</div>
          </div>
        </div>

        {/* Task Modal */}
        {showTaskModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white border-4 border-black rounded-none p-8 max-w-2xl w-full shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <h2 className="text-2xl font-bold mb-6">Add New Task</h2>
              <form className="space-y-4">
                <div>
                  <label className="block font-bold mb-2">Task Title</label>
                  <input type="text" className="w-full border-2 border-black p-2" placeholder="Enter task title" />
                </div>
                <div>
                  <label className="block font-bold mb-2">Description</label>
                  <textarea className="w-full border-2 border-black p-2 h-20" placeholder="Task description" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold mb-2">Subject</label>
                    <select className="w-full border-2 border-black p-2">
                      <option>Mathematics</option>
                      <option>Physics</option>
                      <option>Chemistry</option>
                      <option>Literature</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold mb-2">Priority</label>
                    <select className="w-full border-2 border-black p-2">
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold mb-2">Due Date</label>
                    <input type="date" className="w-full border-2 border-black p-2" />
                  </div>
                  <div>
                    <label className="block font-bold mb-2">Due Time</label>
                    <input type="time" className="w-full border-2 border-black p-2" />
                  </div>
                </div>
                <div>
                  <label className="block font-bold mb-2">Estimated Duration (minutes)</label>
                  <input type="number" className="w-full border-2 border-black p-2" placeholder="60" />
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowTaskModal(false)}
                    className="flex-1 bg-gray-200 border-4 border-black px-4 py-2 font-bold hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white border-4 border-black px-4 py-2 font-bold hover:bg-blue-700"
                  >
                    Add Task
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Session Modal */}
        {showSessionModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white border-4 border-black rounded-none p-8 max-w-2xl w-full shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <h2 className="text-2xl font-bold mb-6">Schedule Study Session</h2>
              <form className="space-y-4">
                <div>
                  <label className="block font-bold mb-2">Session Title</label>
                  <input type="text" className="w-full border-2 border-black p-2" placeholder="Study session title" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold mb-2">Subject</label>
                    <select className="w-full border-2 border-black p-2">
                      <option>Mathematics</option>
                      <option>Physics</option>
                      <option>Chemistry</option>
                      <option>Literature</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold mb-2">Session Type</label>
                    <select className="w-full border-2 border-black p-2">
                      <option>Study</option>
                      <option>Review</option>
                      <option>Exam</option>
                      <option>Assignment</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold mb-2">Date</label>
                    <input type="date" className="w-full border-2 border-black p-2" />
                  </div>
                  <div>
                    <label className="block font-bold mb-2">Location</label>
                    <input type="text" className="w-full border-2 border-black p-2" placeholder="Library, Home, etc." />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold mb-2">Start Time</label>
                    <input type="time" className="w-full border-2 border-black p-2" />
                  </div>
                  <div>
                    <label className="block font-bold mb-2">End Time</label>
                    <input type="time" className="w-full border-2 border-black p-2" />
                  </div>
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowSessionModal(false)}
                    className="flex-1 bg-gray-200 border-4 border-black px-4 py-2 font-bold hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-green-600 text-white border-4 border-black px-4 py-2 font-bold hover:bg-green-700"
                  >
                    Schedule Session
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Planner;

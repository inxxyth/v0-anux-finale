'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '../../../lib/supabase/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Assignment {
  id: string;
  name: string;
  className: string;
  dueDate: string;
  score?: number;
  status: 'graded' | 'pending' | 'missing';
}

interface SubjectData {
  name: string;
  average: number;
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
  teacher: string;
  color: string;
  assignments: Assignment[];
  history: { date: string; score: number }[];
}

interface GradesData {
  gpa: number;
  subjects: SubjectData[];
  overallProgress: { date: string; score: number }[];
  aiInsights: string[];
}

const Grades = () => {
  const [gradesData, setGradesData] = useState<GradesData>({
    gpa: 3.7,
    subjects: [
      {
        name: 'Mathematics',
        average: 92,
        trend: 'up',
        trendValue: 5,
        teacher: 'Ms. Johnson',
        color: '#3B82F6',
        assignments: [
          { id: '1', name: 'Calculus Quiz', className: 'Mathematics', dueDate: '2024-04-15', score: 88, status: 'graded' },
          { id: '2', name: 'Algebra Test', className: 'Mathematics', dueDate: '2024-04-10', score: 95, status: 'graded' },
          { id: '3', name: 'Geometry Project', className: 'Mathematics', dueDate: '2024-04-20', score: undefined, status: 'pending' }
        ],
        history: [
          { date: 'Jan', score: 85 },
          { date: 'Feb', score: 88 },
          { date: 'Mar', score: 92 }
        ]
      },
      {
        name: 'Physics',
        average: 78,
        trend: 'down',
        trendValue: -3,
        teacher: 'Dr. Smith',
        color: '#10B981',
        assignments: [
          { id: '4', name: 'Mechanics Lab', className: 'Physics', dueDate: '2024-04-12', score: 82, status: 'graded' },
          { id: '5', name: 'Waves Quiz', className: 'Physics', dueDate: '2024-04-08', score: 75, status: 'graded' },
          { id: '6', name: 'Optics Test', className: 'Physics', dueDate: '2024-04-18', score: undefined, status: 'pending' }
        ],
        history: [
          { date: 'Jan', score: 82 },
          { date: 'Feb', score: 80 },
          { date: 'Mar', score: 78 }
        ]
      },
      {
        name: 'Literature',
        average: 85,
        trend: 'stable',
        trendValue: 0,
        teacher: 'Ms. Davis',
        color: '#8B5CF6',
        assignments: [
          { id: '7', name: 'Essay Assignment', className: 'Literature', dueDate: '2024-04-14', score: 87, status: 'graded' },
          { id: '8', name: 'Poetry Analysis', className: 'Literature', dueDate: '2024-04-09', score: 83, status: 'graded' },
          { id: '9', name: 'Book Report', className: 'Literature', dueDate: '2024-04-22', score: undefined, status: 'pending' }
        ],
        history: [
          { date: 'Jan', score: 84 },
          { date: 'Feb', score: 86 },
          { date: 'Mar', score: 85 }
        ]
      },
      {
        name: 'Chemistry',
        average: 88,
        trend: 'up',
        trendValue: 7,
        teacher: 'Dr. Brown',
        color: '#EF4444',
        assignments: [
          { id: '10', name: 'Organic Chemistry Quiz', className: 'Chemistry', dueDate: '2024-04-13', score: 91, status: 'graded' },
          { id: '11', name: 'Lab Report', className: 'Chemistry', dueDate: '2024-04-07', score: 85, status: 'graded' },
          { id: '12', name: 'Final Exam', className: 'Chemistry', dueDate: '2024-04-25', score: undefined, status: 'pending' }
        ],
        history: [
          { date: 'Jan', score: 80 },
          { date: 'Feb', score: 84 },
          { date: 'Mar', score: 88 }
        ]
      }
    ],
    overallProgress: [
      { date: 'Jan', score: 82 },
      { date: 'Feb', score: 84 },
      { date: 'Mar', score: 86 }
    ],
    aiInsights: [
      'Your strongest subject is Mathematics with 92% average',
      'You tend to perform better earlier in the week',
      'Your Physics scores improve when you use the AI tutor beforehand',
      'Recommended: Spend more time on Physics before upcoming exam'
    ]
  });

  const [selectedSubject, setSelectedSubject] = useState<SubjectData | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'assignments' | 'progress'>('overview');
  const [filters, setFilters] = useState({
    class: 'all',
    status: 'all',
    dateRange: 'all'
  });
  const [sortConfig, setSortConfig] = useState({
    key: 'dueDate',
    direction: 'asc' as 'asc' | 'desc'
  });

  const supabase = createClient();

  const CircularProgress = ({ percentage, color }: { percentage: number; color: string }) => {
    const radius = 45;
    const strokeWidth = 8;
    const normalizedRadius = radius - strokeWidth * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="relative">
        <svg
          height={radius * 2}
          width={radius * 2}
          className="transform -rotate-90"
        >
          <circle
            stroke="black"
            fill="transparent"
            strokeWidth={strokeWidth}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            stroke={color}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset }}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold">{percentage}%</span>
        </div>
      </div>
    );
  };

  const getFilteredAssignments = () => {
    let assignments = gradesData.subjects.flatMap(subject => 
      subject.assignments.map(assignment => ({
        ...assignment,
        subjectColor: subject.color
      }))
    );

    if (filters.class !== 'all') {
      assignments = assignments.filter(a => a.className === filters.class);
    }
    if (filters.status !== 'all') {
      assignments = assignments.filter(a => a.status === filters.status);
    }

    assignments.sort((a, b) => {
      const aValue = a[sortConfig.key as keyof typeof a];
      const bValue = b[sortConfig.key as keyof typeof b];
      if (aValue === undefined || bValue === undefined) return 0;
      
      if (sortConfig.direction === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return assignments;
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      graded: 'bg-green-400 border-2 border-black',
      pending: 'bg-yellow-400 border-2 border-black',
      missing: 'bg-red-400 border-2 border-black'
    };
    return (
      <span className={`px-3 py-1 font-semibold ${styles[status as keyof typeof styles]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getTrendIcon = (trend: string, value: number) => {
    if (trend === 'up') return <span className="text-green-600 font-bold">+{value}%</span>;
    if (trend === 'down') return <span className="text-red-600 font-bold">{value}%</span>;
    return <span className="text-gray-600 font-bold">0%</span>;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-white border-4 border-black rounded-none p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <h1 className="text-3xl font-bold">Grades & Performance</h1>
          <div className="flex gap-4 mt-4">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-6 py-2 font-bold border-4 border-black transition-colors ${
                activeTab === 'overview' ? 'bg-blue-600 text-white' : 'bg-white hover:bg-gray-100'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('assignments')}
              className={`px-6 py-2 font-bold border-4 border-black transition-colors ${
                activeTab === 'assignments' ? 'bg-blue-600 text-white' : 'bg-white hover:bg-gray-100'
              }`}
            >
              Assignments
            </button>
            <button
              onClick={() => setActiveTab('progress')}
              className={`px-6 py-2 font-bold border-4 border-black transition-colors ${
                activeTab === 'progress' ? 'bg-blue-600 text-white' : 'bg-white hover:bg-gray-100'
              }`}
            >
              Progress
            </button>
          </div>
        </div>

        {activeTab === 'overview' && (
          <>
            {/* GPA Card */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-white">
              <div className="text-center">
                <h2 className="text-2xl font-bold mb-2">Overall GPA</h2>
                <div className="text-6xl font-bold">{gradesData.gpa.toFixed(1)}</div>
                <p className="text-lg mt-2">Excellent Performance!</p>
              </div>
            </div>

            {/* Subject Performance Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {gradesData.subjects.map((subject) => (
                <div
                  key={subject.name}
                  onClick={() => setSelectedSubject(subject)}
                  className="bg-white border-4 border-black rounded-none p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] cursor-pointer hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] transition-shadow"
                >
                  <h3 className="font-bold text-lg mb-4">{subject.name}</h3>
                  <div className="flex justify-center mb-4">
                    <CircularProgress percentage={subject.average} color={subject.color} />
                  </div>
                  <div className="text-center mb-2">
                    {getTrendIcon(subject.trend, subject.trendValue)}
                  </div>
                  <p className="text-sm text-gray-600 text-center">{subject.teacher}</p>
                </div>
              ))}
            </div>

            {/* AI Performance Analysis */}
            <div className="bg-purple-100 border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <h2 className="text-2xl font-bold mb-6">AI Performance Analysis</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {gradesData.aiInsights.map((insight, index) => (
                  <div key={index} className="bg-white border-2 border-black p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-purple-600 border-2 border-black rounded-full flex items-center justify-center text-white font-bold text-sm">
                        AI
                      </div>
                      <p className="text-gray-800">{insight}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === 'assignments' && (
          <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            {/* Filters */}
            <div className="flex gap-4 mb-6">
              <select
                value={filters.class}
                onChange={(e) => setFilters({ ...filters, class: e.target.value })}
                className="border-2 border-black p-2 font-semibold"
              >
                <option value="all">All Classes</option>
                {gradesData.subjects.map(subject => (
                  <option key={subject.name} value={subject.name}>{subject.name}</option>
                ))}
              </select>
              
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="border-2 border-black p-2 font-semibold"
              >
                <option value="all">All Status</option>
                <option value="graded">Graded</option>
                <option value="pending">Pending</option>
                <option value="missing">Missing</option>
              </select>
            </div>

            {/* Assignments Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-2 border-black">
                <thead className="bg-gray-100 border-b-2 border-black">
                  <tr>
                    <th 
                      onClick={() => setSortConfig({ key: 'name', direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' })}
                      className="border-r-2 border-black p-4 text-left font-bold cursor-pointer"
                    >
                      Assignment {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? 'up' : 'down')}
                    </th>
                    <th 
                      onClick={() => setSortConfig({ key: 'className', direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' })}
                      className="border-r-2 border-black p-4 text-left font-bold cursor-pointer"
                    >
                      Class {sortConfig.key === 'className' && (sortConfig.direction === 'asc' ? 'up' : 'down')}
                    </th>
                    <th 
                      onClick={() => setSortConfig({ key: 'dueDate', direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' })}
                      className="border-r-2 border-black p-4 text-left font-bold cursor-pointer"
                    >
                      Due Date {sortConfig.key === 'dueDate' && (sortConfig.direction === 'asc' ? 'up' : 'down')}
                    </th>
                    <th 
                      onClick={() => setSortConfig({ key: 'score', direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' })}
                      className="border-r-2 border-black p-4 text-left font-bold cursor-pointer"
                    >
                      Score {sortConfig.key === 'score' && (sortConfig.direction === 'asc' ? 'up' : 'down')}
                    </th>
                    <th className="p-4 text-left font-bold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {getFilteredAssignments().map((assignment) => (
                    <tr key={assignment.id} className="border-b-2 border-black">
                      <td className="border-r-2 border-black p-4">{assignment.name}</td>
                      <td className="border-r-2 border-black p-4">{assignment.className}</td>
                      <td className="border-r-2 border-black p-4">{assignment.dueDate}</td>
                      <td className="border-r-2 border-black p-4">
                        {assignment.score ? `${assignment.score}%` : '-'}
                      </td>
                      <td className="p-4">{getStatusBadge(assignment.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="space-y-6">
            {/* Overall Progress */}
            <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <h2 className="text-2xl font-bold mb-6">Overall Performance Trend</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={gradesData.overallProgress}>
                    <CartesianGrid strokeDasharray="3 3" stroke="black" />
                    <XAxis dataKey="date" stroke="black" />
                    <YAxis stroke="black" />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="score" 
                      stroke="#3B82F6" 
                      strokeWidth={3}
                      dot={{ fill: '#3B82F6', r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Subject Comparison */}
            <div className="bg-white border-4 border-black rounded-none p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <h2 className="text-2xl font-bold mb-6">Subject Comparison</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={gradesData.subjects[0].history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="black" />
                    <XAxis dataKey="date" stroke="black" />
                    <YAxis stroke="black" />
                    <Tooltip />
                    <Legend />
                    {gradesData.subjects.map((subject) => (
                      <Line
                        key={subject.name}
                        type="monotone"
                        dataKey="score"
                        data={subject.history}
                        stroke={subject.color}
                        strokeWidth={3}
                        name={subject.name}
                        dot={{ r: 6 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Subject Detail Drawer */}
        {selectedSubject && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white border-4 border-black rounded-none p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-3xl font-bold">{selectedSubject.name}</h2>
                  <p className="text-gray-600">{selectedSubject.teacher}</p>
                </div>
                <button
                  onClick={() => setSelectedSubject(null)}
                  className="bg-red-600 text-white border-4 border-black px-4 py-2 font-bold hover:bg-red-700"
                >
                  ×
                </button>
              </div>

              {/* Assignments List */}
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-4">Assignments</h3>
                <div className="space-y-3">
                  {selectedSubject.assignments.map((assignment) => (
                    <div key={assignment.id} className="bg-gray-50 border-2 border-black p-4 flex justify-between items-center">
                      <div>
                        <h4 className="font-bold">{assignment.name}</h4>
                        <p className="text-sm text-gray-600">Due: {assignment.dueDate}</p>
                      </div>
                      <div className="text-right">
                        {assignment.score ? (
                          <div className="text-2xl font-bold">{assignment.score}%</div>
                        ) : (
                          <div className="text-lg font-semibold text-gray-500">Pending</div>
                        )}
                        {getStatusBadge(assignment.status)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Score History Chart */}
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-4">Score History</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={selectedSubject.history}>
                      <CartesianGrid strokeDasharray="3 3" stroke="black" />
                      <XAxis dataKey="date" stroke="black" />
                      <YAxis stroke="black" />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke={selectedSubject.color}
                        strokeWidth={3}
                        dot={{ fill: selectedSubject.color, r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* AI Insight */}
              <div className="bg-blue-100 border-4 border-black p-6">
                <h3 className="text-xl font-bold mb-3">AI Insight</h3>
                <p className="text-gray-800">
                  You've improved {selectedSubject.trend === 'up' ? Math.abs(selectedSubject.trendValue) : 0}% 
                  in {selectedSubject.name} this month
                </p>
                <div className="mt-4">
                  <h4 className="font-bold mb-2">Areas to improve:</h4>
                  <ul className="list-disc list-inside text-gray-800">
                    {selectedSubject.assignments
                      .filter(a => a.score && a.score < 80)
                      .slice(0, 3)
                      .map((assignment) => (
                        <li key={assignment.id}>{assignment.name}: {assignment.score}%</li>
                      ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Grades;

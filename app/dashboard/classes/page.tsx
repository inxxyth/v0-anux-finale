'use client';

import React, { useState } from 'react';
import { BookOpen, Plus, FileText, Calendar, Users, Star, TrendingUp, Clock, Award } from 'lucide-react';
import { createClient } from '../../../lib/supabase/client';

interface ClassData {
  id: string;
  name: string;
  subject: string;
  teacher: string;
  description: string;
  color: string;
  progress: number;
  totalAssignments: number;
  completedAssignments: number;
  nextClass: string;
  materials: number;
  students?: number;
  averageGrade?: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

const Classes = () => {
  const [classes, setClasses] = useState<ClassData[]>([
    {
      id: '1',
      name: 'Advanced Mathematics',
      subject: 'Mathematics',
      teacher: 'Ms. Johnson',
      description: 'Calculus, algebra, and advanced mathematical concepts',
      color: '#3B82F6',
      progress: 78,
      totalAssignments: 12,
      completedAssignments: 9,
      nextClass: 'Today, 2:00 PM',
      materials: 24,
      students: 28,
      averageGrade: 92,
      difficulty: 'Advanced'
    },
    {
      id: '2',
      name: 'Physics Fundamentals',
      subject: 'Physics',
      teacher: 'Dr. Smith',
      description: 'Mechanics, thermodynamics, and modern physics',
      color: '#10B981',
      progress: 65,
      totalAssignments: 10,
      completedAssignments: 6,
      nextClass: 'Tomorrow, 10:00 AM',
      materials: 18,
      students: 22,
      averageGrade: 85,
      difficulty: 'Intermediate'
    },
    {
      id: '3',
      name: 'Literature Analysis',
      subject: 'Literature',
      teacher: 'Ms. Davis',
      description: 'Classic literature, poetry analysis, and creative writing',
      color: '#8B5CF6',
      progress: 82,
      totalAssignments: 8,
      completedAssignments: 7,
      nextClass: 'Friday, 1:00 PM',
      materials: 15,
      students: 25,
      averageGrade: 88,
      difficulty: 'Intermediate'
    },
    {
      id: '4',
      name: 'Chemistry Lab',
      subject: 'Chemistry',
      teacher: 'Dr. Brown',
      description: 'Organic chemistry, lab techniques, and chemical analysis',
      color: '#EF4444',
      progress: 71,
      totalAssignments: 14,
      completedAssignments: 10,
      nextClass: 'Thursday, 3:00 PM',
      materials: 32,
      students: 20,
      averageGrade: 89,
      difficulty: 'Advanced'
    }
  ]);

  const [selectedClass, setSelectedClass] = useState<ClassData | null>(null);
  const [activeView, setActiveView] = useState<'grid' | 'list'>('grid');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const supabase = createClient();

  const getDifficultyBadge = (difficulty: string) => {
    const colors = {
      Beginner: 'bg-green-400',
      Intermediate: 'bg-yellow-400',
      Advanced: 'bg-red-400'
    };
    return (
      <span className={`${colors[difficulty as keyof typeof colors]} border-2 border-black px-2 py-1 text-xs font-bold`}>
        {difficulty}
      </span>
    );
  };

  const ClassCard = ({ classData }: { classData: ClassData }) => (
    <div
      onClick={() => setSelectedClass(classData)}
      className="bg-white border-4 border-black rounded-none p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] cursor-pointer hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] transition-shadow"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 border-4 border-black rounded flex items-center justify-center" style={{ backgroundColor: classData.color }}>
          <BookOpen className="w-6 h-6 text-white" />
        </div>
        {getDifficultyBadge(classData.difficulty)}
      </div>
      
      <h3 className="text-xl font-bold mb-2">{classData.name}</h3>
      <p className="text-gray-600 text-sm mb-4">{classData.description}</p>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">Teacher:</span>
          <span>{classData.teacher}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">Progress:</span>
          <span className="font-bold">{classData.progress}%</span>
        </div>
        
        <div className="w-full bg-gray-200 border-2 border-black h-4">
          <div 
            className="h-full border-r-2 border-black transition-all duration-300"
            style={{ width: `${classData.progress}%`, backgroundColor: classData.color }}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            <span>{classData.completedAssignments}/{classData.totalAssignments}</span>
          </div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            <span>{classData.materials} materials</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-sm font-semibold bg-gray-100 border-2 border-black p-2">
          <Calendar className="w-4 h-4" />
          <span>{classData.nextClass}</span>
        </div>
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
              <h1 className="text-3xl font-bold">My Classes</h1>
              <p className="text-gray-600">Manage your courses, assignments, and learning materials</p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setActiveView(activeView === 'grid' ? 'list' : 'grid')}
                className="bg-gray-200 border-4 border-black px-4 py-2 font-bold hover:bg-gray-300 transition-colors"
              >
                {activeView === 'grid' ? 'List View' : 'Grid View'}
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-600 text-white border-4 border-black px-6 py-2 font-bold hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Create Class
              </button>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-100 border-4 border-black p-4 text-center">
            <div className="text-3xl font-bold">{classes.length}</div>
            <div className="text-sm font-semibold">Active Classes</div>
          </div>
          <div className="bg-green-100 border-4 border-black p-4 text-center">
            <div className="text-3xl font-bold">
              {classes.reduce((acc, c) => acc + c.completedAssignments, 0)}
            </div>
            <div className="text-sm font-semibold">Completed Assignments</div>
          </div>
          <div className="bg-purple-100 border-4 border-black p-4 text-center">
            <div className="text-3xl font-bold">
              {classes.reduce((acc, c) => acc + c.materials, 0)}
            </div>
            <div className="text-sm font-semibold">Total Materials</div>
          </div>
          <div className="bg-yellow-100 border-4 border-black p-4 text-center">
            <div className="text-3xl font-bold">
              {Math.round(classes.reduce((acc, c) => acc + (c.averageGrade || 0), 0) / classes.length)}%
            </div>
            <div className="text-sm font-semibold">Average Grade</div>
          </div>
        </div>

        {/* Classes Grid/List */}
        {activeView === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {classes.map((classData) => (
              <ClassCard key={classData.id} classData={classData} />
            ))}
          </div>
        ) : (
          <div className="bg-white border-4 border-black rounded-none shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100 border-b-4 border-black">
                  <tr>
                    <th className="border-r-2 border-black p-4 text-left font-bold">Class</th>
                    <th className="border-r-2 border-black p-4 text-left font-bold">Teacher</th>
                    <th className="border-r-2 border-black p-4 text-left font-bold">Progress</th>
                    <th className="border-r-2 border-black p-4 text-left font-bold">Assignments</th>
                    <th className="border-r-2 border-black p-4 text-left font-bold">Next Class</th>
                    <th className="p-4 text-left font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map((classData) => (
                    <tr key={classData.id} className="border-b-2 border-black">
                      <td className="border-r-2 border-black p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 border-2 border-black rounded" style={{ backgroundColor: classData.color }} />
                          <div>
                            <div className="font-bold">{classData.name}</div>
                            <div className="text-sm text-gray-600">{classData.subject}</div>
                          </div>
                        </div>
                      </td>
                      <td className="border-r-2 border-black p-4">{classData.teacher}</td>
                      <td className="border-r-2 border-black p-4">
                        <div className="flex items-center gap-2">
                          <div className="w-full bg-gray-200 border-2 border-black h-4 max-w-20">
                            <div 
                              className="h-full border-r-2 border-black"
                              style={{ width: `${classData.progress}%`, backgroundColor: classData.color }}
                            />
                          </div>
                          <span className="font-bold">{classData.progress}%</span>
                        </div>
                      </td>
                      <td className="border-r-2 border-black p-4">
                        {classData.completedAssignments}/{classData.totalAssignments}
                      </td>
                      <td className="border-r-2 border-black p-4">{classData.nextClass}</td>
                      <td className="p-4">
                        <button
                          onClick={() => setSelectedClass(classData)}
                          className="bg-blue-600 text-white border-2 border-black px-3 py-1 font-bold hover:bg-blue-700"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Class Detail Modal */}
        {selectedClass && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white border-4 border-black rounded-none p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 border-4 border-black rounded flex items-center justify-center" style={{ backgroundColor: selectedClass.color }}>
                    <BookOpen className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold">{selectedClass.name}</h2>
                    <p className="text-gray-600">{selectedClass.description}</p>
                    <div className="flex gap-2 mt-2">
                      {getDifficultyBadge(selectedClass.difficulty)}
                      <span className="bg-gray-200 border-2 border-black px-2 py-1 text-xs font-bold">
                        {selectedClass.subject}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedClass(null)}
                  className="bg-red-600 text-white border-4 border-black px-4 py-2 font-bold hover:bg-red-700"
                >
                  ×
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-gray-100 border-4 border-black p-4 text-center">
                  <Users className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{selectedClass.students}</div>
                  <div className="text-sm font-semibold">Students</div>
                </div>
                <div className="bg-gray-100 border-4 border-black p-4 text-center">
                  <Award className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{selectedClass.averageGrade}%</div>
                  <div className="text-sm font-semibold">Average Grade</div>
                </div>
                <div className="bg-gray-100 border-4 border-black p-4 text-center">
                  <BookOpen className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{selectedClass.materials}</div>
                  <div className="text-sm font-semibold">Materials</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 border-4 border-black p-6">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Recent Assignments
                  </h3>
                  <div className="space-y-3">
                    <div className="bg-white border-2 border-black p-3 flex justify-between items-center">
                      <div>
                        <div className="font-bold">Chapter 5 Quiz</div>
                        <div className="text-sm text-gray-600">Due: Tomorrow</div>
                      </div>
                      <span className="bg-yellow-400 border-2 border-black px-2 py-1 text-xs font-bold">Pending</span>
                    </div>
                    <div className="bg-white border-2 border-black p-3 flex justify-between items-center">
                      <div>
                        <div className="font-bold">Lab Report</div>
                        <div className="text-sm text-gray-600">Due: Next Week</div>
                      </div>
                      <span className="bg-green-400 border-2 border-black px-2 py-1 text-xs font-bold">Completed</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 border-4 border-black p-6">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <BookOpen className="w-5 h-5" />
                    Learning Materials
                  </h3>
                  <div className="space-y-3">
                    <div className="bg-white border-2 border-black p-3 flex justify-between items-center">
                      <div>
                        <div className="font-bold">Chapter 4 Notes</div>
                        <div className="text-sm text-gray-600">PDF, 2.3 MB</div>
                      </div>
                      <button className="bg-blue-600 text-white border-2 border-black px-3 py-1 text-sm font-bold hover:bg-blue-700">
                        Download
                      </button>
                    </div>
                    <div className="bg-white border-2 border-black p-3 flex justify-between items-center">
                      <div>
                        <div className="font-bold">Practice Problems</div>
                        <div className="text-sm text-gray-600">PDF, 1.8 MB</div>
                      </div>
                      <button className="bg-blue-600 text-white border-2 border-black px-3 py-1 text-sm font-bold hover:bg-blue-700">
                        Download
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Create Class Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white border-4 border-black rounded-none p-8 max-w-2xl w-full shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
              <h2 className="text-2xl font-bold mb-6">Create New Class</h2>
              <form className="space-y-4">
                <div>
                  <label className="block font-bold mb-2">Class Name</label>
                  <input type="text" className="w-full border-2 border-black p-2" placeholder="e.g., Advanced Mathematics" />
                </div>
                <div>
                  <label className="block font-bold mb-2">Subject</label>
                  <select className="w-full border-2 border-black p-2">
                    <option>Mathematics</option>
                    <option>Physics</option>
                    <option>Chemistry</option>
                    <option>Literature</option>
                    <option>History</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-2">Teacher</label>
                  <input type="text" className="w-full border-2 border-black p-2" placeholder="Teacher name" />
                </div>
                <div>
                  <label className="block font-bold mb-2">Description</label>
                  <textarea className="w-full border-2 border-black p-2 h-24" placeholder="Class description" />
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 bg-gray-200 border-4 border-black px-4 py-2 font-bold hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 text-white border-4 border-black px-4 py-2 font-bold hover:bg-blue-700"
                  >
                    Create Class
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

export default Classes;

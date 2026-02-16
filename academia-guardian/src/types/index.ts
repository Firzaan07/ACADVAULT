export interface Student {
  id: string;
  name: string;
  email: string;
  enrollmentNumber: string;
  department: string;
  semester: number;
  assignedFacultyId?: string;
  createdAt: Date;
}

export interface Faculty {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  assignedStudents: string[];
  createdAt: Date;
}

export interface AcademicRecord {
  id: string;
  studentId: string;
  subject: string;
  marks: number;
  maxMarks: number;
  attendance: number;
  remarks?: string;
  semester: number;
  updatedBy: string;
  updatedAt: Date;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: 'login' | 'logout' | 'create' | 'update' | 'delete';
  description: string;
  timestamp: Date;
  targetType?: 'student' | 'faculty' | 'academic_record';
  targetId?: string;
}

export type PerformanceStatus = 'excellent' | 'good' | 'average' | 'needs_improvement';

export interface DashboardStats {
  totalStudents: number;
  totalFaculty: number;
  averagePerformance: number;
  recentActivities: ActivityLog[];
}

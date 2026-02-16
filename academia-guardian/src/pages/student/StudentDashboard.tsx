import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { PerformanceIndicator } from '@/components/dashboard/PerformanceIndicator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { mockStudents, mockAcademicRecords, getPerformanceStatus } from '@/data/mockData';
import { useAuth } from '@/contexts/AuthContext';
import { BookOpen, TrendingUp, ClipboardList, Award } from 'lucide-react';
import { apiClient } from '@/services/api';

interface AssignedFacultyInfo {
  name: string;
  email?: string | null;
  department?: string | null;
}

export default function StudentDashboard() {
  const { user } = useAuth();

  const [assignedFaculty, setAssignedFaculty] = useState<AssignedFacultyInfo | null>(null);

  // Load assigned faculty information for the logged-in student from backend
  useEffect(() => {
    const loadStudentProfile = async () => {
      try {
        const response = await apiClient.getCurrentStudentProfile();
        if (response.success && response.student) {
          const s = response.student;
          if (s.assignedFacultyId && s.facultyName) {
            setAssignedFaculty({
              name: s.facultyName,
              email: s.facultyEmail,
              department: s.facultyDepartment,
            });
          } else {
            setAssignedFaculty(null);
          }
        }
      } catch (error) {
        console.error('Failed to load student profile', error);
        // If backend profile isn't available, we silently fall back to mock data-only view
      }
    };

    loadStudentProfile();
  }, []);

  // Get current student academic data from mocks (sample statistics)
  const currentStudent = mockStudents.find(s => s.id === 's1');
  const studentRecords = mockAcademicRecords.filter(r => r.studentId === 's1');

  // Calculate overall performance
  const overallPerformance = studentRecords.length > 0
    ? Math.round(studentRecords.reduce((acc, r) => acc + (r.marks / r.maxMarks) * 100, 0) / studentRecords.length)
    : 0;

  // Calculate average attendance
  const avgAttendance = studentRecords.length > 0
    ? Math.round(studentRecords.reduce((acc, r) => acc + r.attendance, 0) / studentRecords.length)
    : 0;

  const performanceStatus = getPerformanceStatus(overallPerformance);

  return (
    <DashboardLayout title="Student Dashboard">
      <div className="space-y-6">
        {/* Welcome Section */}
        <Card>
          <CardHeader>
            <CardTitle>Welcome back, {user?.name}!</CardTitle>
            <CardDescription>
              Here's your academic progress overview for the current semester.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              {currentStudent && (
                <>
                  <Badge variant="secondary">
                    {currentStudent.enrollmentNumber}
                  </Badge>
                  <Badge variant="outline">
                    {currentStudent.department}
                  </Badge>
                  <Badge variant="outline">
                    Semester {currentStudent.semester}
                  </Badge>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Subjects"
            value={studentRecords.length}
            description="Enrolled subjects"
            icon={<BookOpen className="w-4 h-4" />}
          />
          <StatsCard
            title="Overall Performance"
            value={`${overallPerformance}%`}
            description={performanceStatus.status}
            icon={<TrendingUp className="w-4 h-4" />}
          />
          <StatsCard
            title="Attendance"
            value={`${avgAttendance}%`}
            description="Average attendance"
            icon={<ClipboardList className="w-4 h-4" />}
          />
          <StatsCard
            title="Performance Status"
            value={performanceStatus.status}
            description="Based on overall marks"
            icon={<Award className="w-4 h-4" />}
          />
        </div>

        {/* Main Content */}
        <div className="grid gap-6 md:grid-cols-3">
          {/* Academic Records */}
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Academic Records</CardTitle>
                <CardDescription>Your marks and attendance by subject</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {studentRecords.map((record) => {
                    const percentage = (record.marks / record.maxMarks) * 100;
                    const status = getPerformanceStatus(percentage);
                    return (
                      <div key={record.id} className="p-4 rounded-lg border">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h4 className="font-medium">{record.subject}</h4>
                            <p className="text-sm text-muted-foreground">
                              Semester {record.semester}
                            </p>
                          </div>
                          <Badge variant={percentage >= 80 ? 'default' : 'secondary'}>
                            {record.marks}/{record.maxMarks}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span className="text-muted-foreground">Marks</span>
                              <span className={status.color}>{percentage.toFixed(0)}%</span>
                            </div>
                            <Progress value={percentage} className="h-2" />
                          </div>
                          <div>
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span className="text-muted-foreground">Attendance</span>
                              <span>{record.attendance}%</span>
                            </div>
                            <Progress value={record.attendance} className="h-2" />
                          </div>
                        </div>
                        {record.remarks && (
                          <p className="text-sm text-muted-foreground mt-3 pt-3 border-t">
                            <span className="font-medium">Faculty Remarks:</span> {record.remarks}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Performance Indicator */}
            <PerformanceIndicator
              percentage={overallPerformance}
              title="Overall Performance"
            />

            {/* Assigned Faculty */}
            {assignedFaculty && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Assigned Faculty</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="font-medium">{assignedFaculty.name}</p>
                    {assignedFaculty.department && (
                      <p className="text-sm text-muted-foreground">
                        {assignedFaculty.department}
                      </p>
                    )}
                    {assignedFaculty.email && (
                      <p className="text-sm text-muted-foreground">
                        {assignedFaculty.email}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

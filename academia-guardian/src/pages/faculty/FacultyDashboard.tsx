import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Users, BookOpen, TrendingUp, ClipboardList } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/services/api';

interface FacultyStudent {
  id: string;
  fullName: string;
  email: string;
  department?: string;
  studentId?: string;
}

export default function FacultyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [assignedStudents, setAssignedStudents] = useState<FacultyStudent[]>([]);
  const [avgPerformance] = useState<number>(0);
  const [avgAttendance] = useState<number>(0);

  // Load students actually allocated to this faculty from backend
  useEffect(() => {
    const loadStudents = async () => {
      try {
        const facultyProfileResponse = await apiClient.getCurrentFacultyProfile();
        if (!facultyProfileResponse.success || !facultyProfileResponse.faculty) return;

        const facultyId = facultyProfileResponse.faculty.id;
        const studentsResponse = await apiClient.getStudentsByFaculty(facultyId);

        if (studentsResponse.success && Array.isArray(studentsResponse.students)) {
          const mapped: FacultyStudent[] = studentsResponse.students.map((s: any) => ({
            id: s.id,
            fullName: s.fullName || s.name || 'Unknown',
            email: s.email || 'N/A',
            department: s.department,
            studentId: s.studentId,
          }));
          setAssignedStudents(mapped);
        }
      } catch (error) {
        console.error('Failed to load faculty students', error);
      }
    };

    loadStudents();
  }, []);

  return (
    <DashboardLayout title="Faculty Dashboard">
      <div className="space-y-6">
        {/* Welcome Section */}
        <Card>
          <CardHeader>
            <CardTitle>Welcome back, {user?.name}!</CardTitle>
            <CardDescription>
              Here's an overview of your assigned students and their academic progress.
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Assigned Students"
            value={assignedStudents.length}
            description="Students under your guidance"
            icon={<Users className="w-4 h-4" />}
          />
          <StatsCard
            title="Academic Records"
            value={0}
            description="Total records managed"
            icon={<BookOpen className="w-4 h-4" />}
          />
          <StatsCard
            title="Avg Performance"
            value={`${avgPerformance}%`}
            description="Students' average marks"
            icon={<TrendingUp className="w-4 h-4" />}
          />
          <StatsCard
            title="Avg Attendance"
            value={`${avgAttendance}%`}
            description="Overall attendance rate"
            icon={<ClipboardList className="w-4 h-4" />}
          />
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Assigned Students */}
          <Card>
            <CardHeader>
              <CardTitle>Your Students</CardTitle>
              <CardDescription>Students assigned to you</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {assignedStudents.slice(0, 4).map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/50"
                  >
                    <div>
                        <p className="font-medium">{student.fullName}</p>
                        <p className="text-sm text-muted-foreground">
                          {student.department || 'Department not set'}
                        </p>
                    </div>
                      <Badge variant="secondary">{student.studentId || 'N/A'}</Badge>
                  </div>
                ))}
                {assignedStudents.length > 4 && (
                  <Button
                    variant="link"
                    className="w-full"
                    onClick={() => navigate('/faculty/students')}
                  >
                    View all {assignedStudents.length} students
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Updates */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Academic Updates</CardTitle>
              <CardDescription>Latest record modifications</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Manage detailed academic updates for your assigned students in the Academic
                Records module.
              </p>
              <Button
                variant="outline"
                className="w-full mt-2"
                onClick={() => navigate('/faculty/records')}
              >
                Go to Academic Records
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}

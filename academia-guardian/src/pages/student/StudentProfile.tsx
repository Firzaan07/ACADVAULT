import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { mockStudents, mockFaculty, mockAcademicRecords, getPerformanceStatus } from '@/data/mockData';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { Mail, GraduationCap, Calendar, BookOpen, User, Building } from 'lucide-react';

export default function StudentProfile() {
  const { user } = useAuth();

  // Get current student data
  const currentStudent = mockStudents.find(s => s.id === 's1');
  const assignedFaculty = mockFaculty.find(f => f.id === currentStudent?.assignedFacultyId);
  const studentRecords = mockAcademicRecords.filter(r => r.studentId === 's1');

  // Calculate statistics
  const overallPerformance = studentRecords.length > 0
    ? Math.round(studentRecords.reduce((acc, r) => acc + (r.marks / r.maxMarks) * 100, 0) / studentRecords.length)
    : 0;
  const avgAttendance = studentRecords.length > 0
    ? Math.round(studentRecords.reduce((acc, r) => acc + r.attendance, 0) / studentRecords.length)
    : 0;
  const performanceStatus = getPerformanceStatus(overallPerformance);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (!currentStudent) {
    return (
      <DashboardLayout title="My Profile">
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground">Student profile not found.</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="My Profile">
      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Card */}
        <Card className="md:col-span-1">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <Avatar className="w-24 h-24 mb-4">
                <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                  {getInitials(currentStudent.name)}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-semibold">{currentStudent.name}</h2>
              <p className="text-muted-foreground">{currentStudent.email}</p>
              <Badge className="mt-2" variant="secondary">
                {currentStudent.enrollmentNumber}
              </Badge>
            </div>

            <Separator className="my-6" />

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-secondary">
                  <Building className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Department</p>
                  <p className="font-medium">{currentStudent.department}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-secondary">
                  <GraduationCap className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Semester</p>
                  <p className="font-medium">Semester {currentStudent.semester}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-secondary">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Enrolled On</p>
                  <p className="font-medium">
                    {format(new Date(currentStudent.createdAt), 'MMMM d, yyyy')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-secondary">
                  <Mail className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{currentStudent.email}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Details Section */}
        <div className="md:col-span-2 space-y-6">
          {/* Academic Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Academic Summary</CardTitle>
              <CardDescription>Your overall academic performance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg bg-secondary/50 text-center">
                  <p className="text-2xl font-bold">{studentRecords.length}</p>
                  <p className="text-sm text-muted-foreground">Subjects</p>
                </div>
                <div className="p-4 rounded-lg bg-secondary/50 text-center">
                  <p className="text-2xl font-bold">{overallPerformance}%</p>
                  <p className="text-sm text-muted-foreground">Performance</p>
                </div>
                <div className="p-4 rounded-lg bg-secondary/50 text-center">
                  <p className="text-2xl font-bold">{avgAttendance}%</p>
                  <p className="text-sm text-muted-foreground">Attendance</p>
                </div>
                <div className="p-4 rounded-lg bg-secondary/50 text-center">
                  <p className={`text-lg font-bold ${performanceStatus.color}`}>
                    {performanceStatus.status}
                  </p>
                  <p className="text-sm text-muted-foreground">Status</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Assigned Faculty */}
          {assignedFaculty && (
            <Card>
              <CardHeader>
                <CardTitle>Assigned Faculty Advisor</CardTitle>
                <CardDescription>Your academic mentor and guide</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-4">
                  <Avatar className="w-14 h-14">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {getInitials(assignedFaculty.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-semibold">{assignedFaculty.name}</h3>
                    <Badge variant="secondary" className="mt-1">
                      {assignedFaculty.designation}
                    </Badge>
                    <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                      <p className="flex items-center gap-2">
                        <Building className="w-4 h-4" />
                        {assignedFaculty.department}
                      </p>
                      <p className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {assignedFaculty.email}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
              <CardDescription>Your registered contact details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Full Name</p>
                  <p className="font-medium">{currentStudent.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email Address</p>
                  <p className="font-medium">{currentStudent.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Enrollment Number</p>
                  <p className="font-medium">{currentStudent.enrollmentNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Department</p>
                  <p className="font-medium">{currentStudent.department}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}

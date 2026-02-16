import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, Eye } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { apiClient } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

interface FacultyStudent {
  id: string;
  fullName: string;
  email: string;
  department?: string;
  semesterLabel?: string;
  enrollmentNumber?: string;
}

export default function FacultyStudents() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const [assignedStudents, setAssignedStudents] = useState<FacultyStudent[]>([]);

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
            semesterLabel: s.academicYear?.toString(),
            enrollmentNumber: s.studentId,
          }));
          setAssignedStudents(mapped);
        }
      } catch (error) {
        console.error('Failed to load faculty students', error);
      }
    };

    if (user?.role === 'faculty') {
      loadStudents();
    }
  }, [user]);

  const filteredStudents = assignedStudents.filter(
    (student) =>
      student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (student.enrollmentNumber || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedStudent = selectedStudentId 
    ? assignedStudents.find(s => s.id === selectedStudentId) 
    : null;
  
  // Academic records are managed in a separate module; here we only show basic info
  const selectedStudentRecords: any[] = [];

  return (
    <DashboardLayout title="My Students">
      <Card>
        <CardHeader>
          <CardTitle>Assigned Students</CardTitle>
          <CardDescription>View and manage students under your guidance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Enrollment No.</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead>Performance</TableHead>
                  <TableHead>Attendance</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => {
                  return (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{student.fullName}</p>
                          <p className="text-sm text-muted-foreground">{student.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{student.enrollmentNumber || 'N/A'}</Badge>
                      </TableCell>
                      <TableCell>{student.department}</TableCell>
                      <TableCell>{student.semesterLabel || '-'}</TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">N/A</span>
                      </TableCell>
                      <TableCell>N/A</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedStudentId(student.id)}
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Student Details Dialog */}
      <Dialog open={!!selectedStudentId} onOpenChange={() => setSelectedStudentId(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Student Details</DialogTitle>
            <DialogDescription>
              Academic information for {selectedStudent?.name}
            </DialogDescription>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-6">
              {/* Student Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Enrollment Number</p>
                  <p className="font-medium">{selectedStudent.enrollmentNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Department</p>
                  <p className="font-medium">{selectedStudent.department}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Semester</p>
                  <p className="font-medium">Semester {selectedStudent.semester}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{selectedStudent.email}</p>
                </div>
              </div>

              {/* Academic Records */}
              <div>
                <h4 className="font-medium mb-3">Academic Records</h4>
                <div className="space-y-3">
                  {selectedStudentRecords.map((record) => (
                    <div key={record.id} className="p-3 rounded-lg border">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{record.subject}</span>
                        <Badge variant={record.marks >= 80 ? 'default' : 'secondary'}>
                          {record.marks}/{record.maxMarks}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Marks</p>
                          <Progress value={(record.marks / record.maxMarks) * 100} className="h-2 mt-1" />
                        </div>
                        <div>
                          <p className="text-muted-foreground">Attendance</p>
                          <Progress value={record.attendance} className="h-2 mt-1" />
                        </div>
                      </div>
                      {record.remarks && (
                        <p className="text-sm text-muted-foreground mt-2">
                          Remarks: {record.remarks}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

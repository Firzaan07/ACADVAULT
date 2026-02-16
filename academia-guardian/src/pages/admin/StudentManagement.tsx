import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Plus, Edit, Trash2, UserPlus } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { apiClient } from '@/services/api';

interface StudentRow {
  id: string;
  name: string;
  email: string;
  enrollmentNumber: string;
  department: string;
  semester: string;
  createdAt: Date;
  assignedFacultyId?: string | null;
  facultyName?: string | null;
}

interface FacultyRow {
  id: string;
  name: string;
  department: string;
}

export default function StudentManagement() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [facultyList, setFacultyList] = useState<FacultyRow[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentRow | null>(null);

  // Load students from backend so admin sees all registered students
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await apiClient.getAllStudents();
        if (response.success && Array.isArray(response.students)) {
          const mapped: StudentRow[] = response.students.map((s: any) => ({
            id: s.id,
            name: s.fullName || s.name || 'Unknown',
            email: s.email || 'N/A',
            enrollmentNumber: s.studentId || s.enrollmentNumber || 'N/A',
            department: s.department || 'N/A',
            semester: s.academicYear?.toString() || 'N/A',
            createdAt: s.createdAt ? new Date(s.createdAt) : new Date(),
            assignedFacultyId: s.assignedFacultyId || null,
            facultyName: s.facultyName || null,
          }));
          setStudents(mapped);
        }

        const facultyResponse = await apiClient.getAllFaculty();
        if (facultyResponse.success && Array.isArray(facultyResponse.faculty)) {
          const mappedFaculty: FacultyRow[] = facultyResponse.faculty.map((f: any) => ({
            id: f.id,
            name: f.fullName || f.name || 'Unknown',
            department: f.department || 'N/A',
          }));
          setFacultyList(mappedFaculty);
        }
      } catch (error: any) {
        console.error('Failed to load allocation data', error);
        toast.error('Failed to load students or faculty from server');
      }
    };

    loadData();
  }, []);

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.enrollmentNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddStudent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newStudent: StudentRow = {
      id: `s${Date.now()}`,
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      enrollmentNumber: formData.get('enrollmentNumber') as string,
      department: formData.get('department') as string,
      semester: (formData.get('semester') as string) || 'N/A',
      createdAt: new Date(),
    };
    setStudents([...students, newStudent]);
    setIsAddDialogOpen(false);
    toast.success('Student added successfully');
  };

  const handleUnassignFaculty = async (studentId: string) => {
    try {
      await apiClient.removeStudentFromFaculty(studentId);

      setStudents((prev) =>
        prev.map((s) =>
          s.id === studentId
            ? { ...s, assignedFacultyId: null, facultyName: null }
            : s
        )
      );

      toast.success('Faculty unassigned successfully');
    } catch (error: any) {
      console.error('Failed to unassign faculty', error);
      const message = error?.response?.data?.error || 'Failed to unassign faculty';
      toast.error(message);
    }
  };

  const handleAssignFaculty = async (facultyId: string) => {
    if (!selectedStudent) return;

    try {
      await apiClient.assignStudentToFaculty(selectedStudent.id, facultyId);

      const selectedFaculty = facultyList.find((f) => f.id === facultyId);

      setStudents((prev) =>
        prev.map((s) =>
          s.id === selectedStudent.id
            ? {
                ...s,
                assignedFacultyId: facultyId,
                facultyName: selectedFaculty?.name || s.facultyName,
              }
            : s
        )
      );

      setIsAssignDialogOpen(false);
      setSelectedStudent(null);
      toast.success('Faculty assigned successfully');
    } catch (error: any) {
      console.error('Failed to assign faculty', error);
      const message = error?.response?.data?.error || 'Failed to assign faculty';
      toast.error(message);
    }
  };

  const getFacultyName = (facultyId?: string | null, facultyName?: string | null) => {
    if (facultyName) return facultyName;
    if (!facultyId) return 'Not assigned';
    const faculty = facultyList.find((f) => f.id === facultyId);
    return faculty?.name || 'Unknown';
  };

  return (
    <DashboardLayout title="Student Management">
      <div className="space-y-6">
        <Card>
          <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Student Allocation Module</CardTitle>
              <CardDescription>View students and assign them to faculty members</CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Student
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Student</DialogTitle>
                  <DialogDescription>
                    Enter the student's information below.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddStudent}>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input id="name" name="name" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" name="email" type="email" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="enrollmentNumber">Enrollment Number</Label>
                      <Input id="enrollmentNumber" name="enrollmentNumber" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="department">Department</Label>
                      <Select name="department" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Computer Science">Computer Science</SelectItem>
                          <SelectItem value="Mathematics">Mathematics</SelectItem>
                          <SelectItem value="Physics">Physics</SelectItem>
                          <SelectItem value="Chemistry">Chemistry</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="semester">Semester</Label>
                      <Select name="semester" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select semester" />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                            <SelectItem key={sem} value={sem.toString()}>
                              Semester {sem}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit">Add Student</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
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
                  <TableHead>Name</TableHead>
                  <TableHead>Enrollment No.</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Semester / Year</TableHead>
                  <TableHead>Assigned Faculty</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{student.name}</p>
                        <p className="text-sm text-muted-foreground">{student.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{student.enrollmentNumber}</Badge>
                    </TableCell>
                    <TableCell>{student.department}</TableCell>
                    <TableCell>Semester {student.semester}</TableCell>
                    <TableCell>
                      <Badge variant={student.assignedFacultyId ? 'default' : 'outline'}>
                        {getFacultyName(student.assignedFacultyId, student.facultyName)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {format(new Date(student.createdAt), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedStudent(student);
                            setIsAssignDialogOpen(true);
                          }}
                          title="Assign Faculty"
                        >
                          <UserPlus className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleUnassignFaculty(student.id)}
                          title="Unassign Faculty"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Faculty List Card */}
      <Card>
        <CardHeader>
          <CardTitle>Faculty Members</CardTitle>
          <CardDescription>All registered faculty available for allocation</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Department</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {facultyList.map((faculty) => (
                  <TableRow key={faculty.id}>
                    <TableCell>
                      <span className="font-medium">{faculty.name}</span>
                    </TableCell>
                    <TableCell>{faculty.department}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Assign Faculty Dialog */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Faculty</DialogTitle>
            <DialogDescription>
              Select a faculty member to assign to {selectedStudent?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
              <Select onValueChange={handleAssignFaculty}>
              <SelectTrigger>
                <SelectValue placeholder="Select faculty" />
              </SelectTrigger>
              <SelectContent>
                {facultyList.map((faculty) => (
                  <SelectItem key={faculty.id} value={faculty.id}>
                    {faculty.name} - {faculty.department}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </DashboardLayout>
  );
}

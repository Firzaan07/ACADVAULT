import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AcademicRecord } from '@/types';
import { Search, Edit, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { apiClient } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

interface AssignedStudent {
  id: string;
  fullName: string;
}

export default function AcademicRecords() {
  const { user } = useAuth();
  const [records, setRecords] = useState<AcademicRecord[]>([]);
  const [assignedStudents, setAssignedStudents] = useState<AssignedStudent[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AcademicRecord | null>(null);

  // Load students assigned to the logged-in faculty from backend
  useEffect(() => {
    const loadStudents = async () => {
      try {
        const facultyProfileResponse = await apiClient.getCurrentFacultyProfile();
        if (!facultyProfileResponse.success || !facultyProfileResponse.faculty) return;

        const facultyId = facultyProfileResponse.faculty.id;
        const studentsResponse = await apiClient.getStudentsByFaculty(facultyId);
        if (studentsResponse.success && Array.isArray(studentsResponse.students)) {
          const mapped: AssignedStudent[] = studentsResponse.students.map((s: any) => ({
            id: s.id,
            fullName: s.fullName || s.name || 'Unknown',
          }));
          setAssignedStudents(mapped);
        }
      } catch (error) {
        console.error('Failed to load assigned students for academic records', error);
      }
    };

    if (user?.role === 'faculty') {
      loadStudents();
    }
  }, [user]);

  const assignedStudentIds = assignedStudents.map(s => s.id);

  // Filter records for assigned students only
  const facultyRecords = records.filter(r => assignedStudentIds.includes(r.studentId));

  const filteredRecords = facultyRecords.filter((record) => {
    const student = assignedStudents.find(s => s.id === record.studentId);
    const query = searchQuery.toLowerCase();
    const studentName = student?.fullName?.toLowerCase() || '';
    const subject = record.subject?.toLowerCase() || '';

    return studentName.includes(query) || subject.includes(query);
  });

  const getStudentName = (studentId: string) => {
    return assignedStudents.find(s => s.id === studentId)?.fullName || 'Unknown';
  };

  const handleUpdateRecord = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedRecord) return;

    const formData = new FormData(e.currentTarget);
    const updatedRecord: AcademicRecord = {
      ...selectedRecord,
      marks: parseInt(formData.get('marks') as string),
      attendance: parseInt(formData.get('attendance') as string),
      remarks: formData.get('remarks') as string,
      updatedAt: new Date(),
    };

    setRecords(records.map(r => r.id === selectedRecord.id ? updatedRecord : r));
    setIsEditDialogOpen(false);
    setSelectedRecord(null);
    toast.success('Academic record updated successfully');
  };

  const handleAddRecord = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const newRecord: AcademicRecord = {
      id: `ar${Date.now()}`,
      studentId: formData.get('studentId') as string,
      subject: formData.get('subject') as string,
      marks: parseInt(formData.get('marks') as string),
      maxMarks: 100,
      attendance: parseInt(formData.get('attendance') as string),
      remarks: formData.get('remarks') as string || undefined,
      semester: parseInt(formData.get('semester') as string),
      updatedBy: user?.id || 'faculty',
      updatedAt: new Date(),
    };

    setRecords([...records, newRecord]);
    setIsAddDialogOpen(false);
    toast.success('Academic record added successfully');
  };

  return (
    <DashboardLayout title="Academic Records">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Academic Records</CardTitle>
              <CardDescription>Manage student marks, attendance, and remarks</CardDescription>
            </div>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Record
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by student or subject..."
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
                  <TableHead>Subject</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Attendance</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">
                      {getStudentName(record.studentId)}
                    </TableCell>
                    <TableCell>{record.subject}</TableCell>
                    <TableCell>
                      <Badge variant={record.marks >= 80 ? 'default' : 'secondary'}>
                        {record.marks}/{record.maxMarks}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={record.attendance >= 75 ? 'default' : 'destructive'}>
                        {record.attendance}%
                      </Badge>
                    </TableCell>
                    <TableCell>Semester {record.semester}</TableCell>
                    <TableCell>
                      {format(new Date(record.updatedAt), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedRecord(record);
                          setIsEditDialogOpen(true);
                        }}
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Record Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Academic Record</DialogTitle>
            <DialogDescription>
              Update marks, attendance, and remarks for {selectedRecord && getStudentName(selectedRecord.studentId)}
            </DialogDescription>
          </DialogHeader>
          {selectedRecord && (
            <form onSubmit={handleUpdateRecord}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Subject</Label>
                  <Input value={selectedRecord.subject} disabled />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="marks">Marks (out of {selectedRecord.maxMarks})</Label>
                    <Input
                      id="marks"
                      name="marks"
                      type="number"
                      min="0"
                      max={selectedRecord.maxMarks}
                      defaultValue={selectedRecord.marks}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="attendance">Attendance (%)</Label>
                    <Input
                      id="attendance"
                      name="attendance"
                      type="number"
                      min="0"
                      max="100"
                      defaultValue={selectedRecord.attendance}
                      required
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="remarks">Remarks</Label>
                  <Textarea
                    id="remarks"
                    name="remarks"
                    defaultValue={selectedRecord.remarks || ''}
                    placeholder="Add remarks about student performance..."
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Update Record</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Record Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Academic Record</DialogTitle>
            <DialogDescription>
              Add a new academic record for a student
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddRecord}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="studentId">Student</Label>
                <Select name="studentId" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select student" />
                  </SelectTrigger>
                  <SelectContent>
                    {assignedStudents.map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" name="subject" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="marks">Marks (out of 100)</Label>
                  <Input
                    id="marks"
                    name="marks"
                    type="number"
                    min="0"
                    max="100"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="attendance">Attendance (%)</Label>
                  <Input
                    id="attendance"
                    name="attendance"
                    type="number"
                    min="0"
                    max="100"
                    required
                  />
                </div>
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
              <div className="grid gap-2">
                <Label htmlFor="remarks">Remarks (optional)</Label>
                <Textarea
                  id="remarks"
                  name="remarks"
                  placeholder="Add remarks about student performance..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Add Record</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

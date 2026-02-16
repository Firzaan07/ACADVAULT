import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { mockAcademicRecords, getPerformanceStatus } from '@/data/mockData';
import { format } from 'date-fns';

export default function StudentRecords() {
  // Get records for current student (using mock student ID s1)
  const studentRecords = mockAcademicRecords.filter(r => r.studentId === 's1');

  // Calculate overall stats
  const overallPerformance = studentRecords.length > 0
    ? Math.round(studentRecords.reduce((acc, r) => acc + (r.marks / r.maxMarks) * 100, 0) / studentRecords.length)
    : 0;
  const avgAttendance = studentRecords.length > 0
    ? Math.round(studentRecords.reduce((acc, r) => acc + r.attendance, 0) / studentRecords.length)
    : 0;
  const totalMarks = studentRecords.reduce((acc, r) => acc + r.marks, 0);
  const totalMaxMarks = studentRecords.reduce((acc, r) => acc + r.maxMarks, 0);

  const performanceStatus = getPerformanceStatus(overallPerformance);

  return (
    <DashboardLayout title="Academic Records">
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Marks</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{totalMarks}/{totalMaxMarks}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Overall Percentage</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{overallPerformance}%</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Average Attendance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{avgAttendance}%</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Performance Status</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold ${performanceStatus.color}`}>
                {performanceStatus.status}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Records Table */}
        <Card>
          <CardHeader>
            <CardTitle>Subject-wise Records</CardTitle>
            <CardDescription>Detailed view of your academic performance by subject</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>Marks</TableHead>
                    <TableHead>Percentage</TableHead>
                    <TableHead>Attendance</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studentRecords.map((record) => {
                    const percentage = (record.marks / record.maxMarks) * 100;
                    const status = getPerformanceStatus(percentage);
                    return (
                      <TableRow key={record.id}>
                        <TableCell className="font-medium">{record.subject}</TableCell>
                        <TableCell>Semester {record.semester}</TableCell>
                        <TableCell>
                          <Badge variant={percentage >= 80 ? 'default' : 'secondary'}>
                            {record.marks}/{record.maxMarks}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={percentage} className="h-2 w-16" />
                            <span className="text-sm">{percentage.toFixed(0)}%</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={record.attendance} className="h-2 w-16" />
                            <span className="text-sm">{record.attendance}%</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className={status.color}>{status.status}</span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(record.updatedAt), 'MMM d, yyyy')}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Faculty Remarks */}
        <Card>
          <CardHeader>
            <CardTitle>Faculty Remarks</CardTitle>
            <CardDescription>Comments and feedback from your faculty</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {studentRecords.filter(r => r.remarks).map((record) => (
                <div key={record.id} className="p-4 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{record.subject}</h4>
                    <Badge variant="outline">Semester {record.semester}</Badge>
                  </div>
                  <p className="text-muted-foreground">{record.remarks}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Updated on {format(new Date(record.updatedAt), 'MMMM d, yyyy')}
                  </p>
                </div>
              ))}
              {studentRecords.filter(r => r.remarks).length === 0 && (
                <p className="text-muted-foreground text-center py-4">
                  No remarks available yet.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

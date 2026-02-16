import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { PerformanceIndicator } from '@/components/dashboard/PerformanceIndicator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { mockStudents, mockFaculty, mockAcademicRecords } from '@/data/mockData';
import { Users, UserCog, GraduationCap, TrendingUp } from 'lucide-react';
import { apiClient } from '@/services/api';
import { ActivityLog } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function AdminDashboard() {
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  // Load recent activity (including allocation actions) for the dashboard feed
  useEffect(() => {
    const loadLogs = async () => {
      try {
        const response = await apiClient.getActivityLogs();
        if (response.success && Array.isArray(response.logs)) {
          const mapped: ActivityLog[] = response.logs.map((log: any) => ({
            id: log.id,
            userId: log.userId,
            userName: log.userName,
            userRole: log.userRole,
            action: log.action,
            description: log.description,
            timestamp: new Date(log.timestamp),
            targetType: log.targetType,
            targetId: log.targetId,
          }));
          setActivityLogs(mapped);
        }
      } catch (error) {
        console.error('Failed to load activity logs for dashboard', error);
      }
    };

    loadLogs();
  }, []);

  const totalStudents = mockStudents.length;
  const totalFaculty = mockFaculty.length;
  
  // Calculate average performance
  const avgPerformance = Math.round(
    mockAcademicRecords.reduce((acc, record) => acc + (record.marks / record.maxMarks) * 100, 0) / 
    mockAcademicRecords.length
  );

  // Department distribution data
  const departmentData = mockStudents.reduce((acc, student) => {
    const existing = acc.find(d => d.name === student.department);
    if (existing) {
      existing.value++;
    } else {
      acc.push({ name: student.department, value: 1 });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  // Performance distribution data
  const performanceData = [
    { range: '90-100', count: mockAcademicRecords.filter(r => (r.marks / r.maxMarks) * 100 >= 90).length },
    { range: '80-89', count: mockAcademicRecords.filter(r => { const p = (r.marks / r.maxMarks) * 100; return p >= 80 && p < 90; }).length },
    { range: '70-79', count: mockAcademicRecords.filter(r => { const p = (r.marks / r.maxMarks) * 100; return p >= 70 && p < 80; }).length },
    { range: '60-69', count: mockAcademicRecords.filter(r => { const p = (r.marks / r.maxMarks) * 100; return p >= 60 && p < 70; }).length },
    { range: '<60', count: mockAcademicRecords.filter(r => (r.marks / r.maxMarks) * 100 < 60).length },
  ];

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Students"
            value={totalStudents}
            description="Enrolled students"
            icon={<Users className="w-4 h-4" />}
            trend={{ value: 12, isPositive: true }}
          />
          <StatsCard
            title="Total Faculty"
            value={totalFaculty}
            description="Active faculty members"
            icon={<UserCog className="w-4 h-4" />}
          />
          <StatsCard
            title="Departments"
            value={departmentData.length}
            description="Academic departments"
            icon={<GraduationCap className="w-4 h-4" />}
          />
          <StatsCard
            title="Avg Performance"
            value={`${avgPerformance}%`}
            description="Overall academic average"
            icon={<TrendingUp className="w-4 h-4" />}
            trend={{ value: 5, isPositive: true }}
          />
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Performance Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Distribution</CardTitle>
              <CardDescription>Student marks distribution by range</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="range" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: 'var(--radius)'
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Department Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Students by Department</CardTitle>
              <CardDescription>Distribution across departments</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={departmentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {departmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: 'var(--radius)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                {departmentData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-sm text-muted-foreground">{entry.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Activity Feed & Performance */}
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2">
            <ActivityFeed activities={activityLogs} />
          </div>
          <PerformanceIndicator 
            percentage={avgPerformance}
            title="Overall Performance"
          />
        </div>
      </div>
    </DashboardLayout>
  );
}

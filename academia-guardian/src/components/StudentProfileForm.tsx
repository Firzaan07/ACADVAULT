import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Loader2 } from 'lucide-react';

interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

interface StudentProfileFormProps {
  googleUser: GoogleUser;
  onSubmit: (data: any) => Promise<void>;
  isLoading?: boolean;
  error?: string;
}

export function StudentProfileForm({ googleUser, onSubmit, isLoading = false, error }: StudentProfileFormProps) {
  const [formData, setFormData] = useState({
    fullName: googleUser.name || '',
    email: googleUser.email || '',
    department: '',
    studentId: '',
    academicYear: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      role: 'student',
      ...formData,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="fullName">Full Name</Label>
        <Input
          id="fullName"
          type="text"
          placeholder="Enter your full name"
          value={formData.fullName}
          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          required
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="Your email"
          value={formData.email}
          disabled
          className="bg-muted"
        />
        <p className="text-xs text-muted-foreground">Auto-filled from Google Sign-In</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="department">Department</Label>
        <Input
          id="department"
          type="text"
          placeholder="Enter your department"
          value={formData.department}
          onChange={(e) => setFormData({ ...formData, department: e.target.value })}
          required
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="studentId">Student ID</Label>
        <Input
          id="studentId"
          type="text"
          placeholder="Enter your student ID"
          value={formData.studentId}
          onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
          required
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="academicYear">Academic Year</Label>
        <Input
          id="academicYear"
          type="text"
          placeholder="e.g., 2024-2025"
          value={formData.academicYear}
          onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
          required
          disabled={isLoading}
        />
      </div>

      <Button type="submit" className="w-full">
        Complete Setup
      </Button>
    </form>
  );
}

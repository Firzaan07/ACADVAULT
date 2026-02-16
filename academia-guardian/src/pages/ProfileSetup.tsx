import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, UserRole } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { GraduationCap, ChevronLeft, AlertCircle, Loader2 } from 'lucide-react';

export default function ProfileSetup() {
  const { 
    isAuthenticated, 
    hasProfile, 
    selectedRole, 
    firebaseUser, 
    saveUserProfile, 
    setSelectedRole,
    isLoading, 
    error 
  } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organizationName: '',
    department: '',
    employeeId: '',
    studentId: '',
    academicYear: '',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
      return;
    }
    if (hasProfile) {
      navigate('/login', { replace: true });
      return;
    }
    if (!selectedRole) {
      navigate('/role-selection', { replace: true });
      return;
    }
    // Pre-fill email from Firebase
    if (firebaseUser?.email) {
      setFormData(prev => ({ ...prev, email: firebaseUser.email || '' }));
    }
    if (firebaseUser?.displayName) {
      setFormData(prev => ({ ...prev, name: firebaseUser.displayName || '' }));
    }
  }, [isAuthenticated, hasProfile, selectedRole, firebaseUser, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const profileData = {
      name: formData.name,
      email: formData.email,
      role: selectedRole,
      ...(selectedRole === 'admin' && { organizationName: formData.organizationName }),
      ...(selectedRole === 'faculty' && { 
        department: formData.department,
        employeeId: formData.employeeId,
      }),
      ...(selectedRole === 'student' && {
        department: formData.department,
        studentId: formData.studentId,
        academicYear: formData.academicYear,
      }),
    };

    // Redirect immediately for fast UX
    navigate(`/${selectedRole}/dashboard`, { replace: true });
    
    // Save profile in background (don't await)
    saveUserProfile(profileData);
  };

  const handleBack = () => {
    setSelectedRole(null);
    navigate('/role-selection');
  };

  if (!isAuthenticated || hasProfile || !selectedRole) {
    return null;
  }

  const getRoleTitle = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'faculty': return 'Faculty';
      case 'student': return 'Student';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/30 px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary">
            <GraduationCap className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Complete Your Profile</h1>
          <p className="text-muted-foreground">
            Set up your {getRoleTitle(selectedRole)} account
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-2">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-medium">
              ✓
            </div>
            <span className="ml-2 text-sm text-muted-foreground">Role</span>
          </div>
          <div className="w-8 h-px bg-primary" />
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
              2
            </div>
            <span className="ml-2 text-sm font-medium">Profile</span>
          </div>
        </div>

        {/* Profile Form Card */}
        <Card>
          <CardHeader>
            <CardTitle>{getRoleTitle(selectedRole)} Profile Setup</CardTitle>
            <CardDescription>
              Please provide your information to complete setup
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Common Fields */}
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  disabled
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">
                  Auto-filled from your authentication
                </p>
              </div>

              {/* Admin-specific fields */}
              {selectedRole === 'admin' && (
                <div className="space-y-2">
                  <Label htmlFor="organizationName">Organization Name</Label>
                  <Input
                    id="organizationName"
                    type="text"
                    placeholder="Enter organization name"
                    value={formData.organizationName}
                    onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
                    required
                    disabled={isLoading}
                  />
                </div>
              )}

              {/* Faculty-specific fields */}
              {selectedRole === 'faculty' && (
                <>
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
                    <Label htmlFor="employeeId">Employee ID</Label>
                    <Input
                      id="employeeId"
                      type="text"
                      placeholder="Enter your employee ID"
                      value={formData.employeeId}
                      onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                      required
                      disabled={isLoading}
                    />
                  </div>
                </>
              )}

              {/* Student-specific fields */}
              {selectedRole === 'student' && (
                <>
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
                </>
              )}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Complete Setup'
                )}
              </Button>
            </form>

            <Button
              type="button"
              variant="ghost"
              className="w-full mt-4"
              onClick={handleBack}
              disabled={isLoading}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back to Role Selection
            </Button>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Secure Student Data Governance System © 2024
        </p>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, UserRole } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RoleSelector } from '@/components/RoleSelector';
import { AdminProfileForm } from '@/components/AdminProfileForm';
import { FacultyProfileForm } from '@/components/FacultyProfileForm';
import { StudentProfileForm } from '@/components/StudentProfileForm';
import { GraduationCap, ChevronLeft } from 'lucide-react';

export default function RoleSetup() {
  const { googleUser, saveUserProfile, isLoading, error, clearGoogleUser } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const navigate = useNavigate();

  if (!googleUser) {
    // Redirect to login if no Google user
    navigate('/login');
    return null;
  }

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
  };

  const handleProfileSubmit = (formData: any) => {
    // Redirect immediately for snappy UX
    navigate(`/${selectedRole}`);
    // Save profile in background
    saveUserProfile(formData);
  };

  const handleBack = () => {
    clearGoogleUser();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/30 px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary">
            <GraduationCap className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            {selectedRole ? 'Complete Your Profile' : 'Select Your Role'}
          </h1>
          <p className="text-muted-foreground">
            {selectedRole
              ? `Set up your ${selectedRole} account`
              : 'Choose your role to get started'}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{selectedRole ? 'Profile Information' : 'Role Selection'}</CardTitle>
            <CardDescription>
              {selectedRole
                ? 'Please provide your information'
                : 'Help us set up your account'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!selectedRole ? (
              <RoleSelector
                selectedRole={selectedRole}
                onRoleSelect={handleRoleSelect}
                error={error}
              />
            ) : (
              <>
                {selectedRole === 'admin' && (
                  <AdminProfileForm
                    googleUser={googleUser}
                    onSubmit={handleProfileSubmit}
                    isLoading={isLoading}
                    error={error}
                  />
                )}
                {selectedRole === 'faculty' && (
                  <FacultyProfileForm
                    googleUser={googleUser}
                    onSubmit={handleProfileSubmit}
                    isLoading={isLoading}
                    error={error}
                  />
                )}
                {selectedRole === 'student' && (
                  <StudentProfileForm
                    googleUser={googleUser}
                    onSubmit={handleProfileSubmit}
                    isLoading={isLoading}
                    error={error}
                  />
                )}
              </>
            )}

            {selectedRole && (
              <Button
                type="button"
                variant="ghost"
                className="w-full mt-4"
                onClick={() => setSelectedRole(null)}
                disabled={isLoading}
              >
                <ChevronLeft className="mr-2 h-4 w-4" />
                Back to Role Selection
              </Button>
            )}
          </CardContent>
        </Card>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleBack}
          disabled={isLoading}
        >
          Back to Login
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          Secure Student Data Governance System © 2024
        </p>
      </div>
    </div>
  );
}

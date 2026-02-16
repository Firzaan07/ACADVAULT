import { useNavigate } from 'react-router-dom';
import { useAuth, UserRole } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GraduationCap, Shield, Users, BookOpen, ChevronRight } from 'lucide-react';
import { useEffect } from 'react';

const roles = [
  {
    id: 'admin' as UserRole,
    title: 'Admin',
    description: 'Manage users, settings, and system configuration',
    icon: Shield,
    color: 'text-red-500',
    bgColor: 'bg-red-50 hover:bg-red-100',
  },
  {
    id: 'faculty' as UserRole,
    title: 'Faculty',
    description: 'Manage students, grades, and academic records',
    icon: Users,
    color: 'text-blue-500',
    bgColor: 'bg-blue-50 hover:bg-blue-100',
  },
  {
    id: 'student' as UserRole,
    title: 'Student',
    description: 'View your academic records and profile',
    icon: BookOpen,
    color: 'text-green-500',
    bgColor: 'bg-green-50 hover:bg-green-100',
  },
];

export default function RoleSelection() {
  const { isAuthenticated, hasProfile, setSelectedRole, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    } else if (hasProfile) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, hasProfile, navigate]);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    navigate('/profile-setup');
  };

  const handleBack = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated || hasProfile) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/30 px-4">
      <div className="w-full max-w-lg space-y-6">
        {/* Header */}
        <div className="flex flex-col items-center space-y-2 text-center">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary">
            <GraduationCap className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Select Your Role</h1>
          <p className="text-muted-foreground">
            Choose your role to get started with the system
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-2">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
              1
            </div>
            <span className="ml-2 text-sm font-medium">Role</span>
          </div>
          <div className="w-8 h-px bg-muted-foreground/30" />
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-sm font-medium">
              2
            </div>
            <span className="ml-2 text-sm text-muted-foreground">Profile</span>
          </div>
        </div>

        {/* Role Selection Card */}
        <Card>
          <CardHeader>
            <CardTitle>Role Selection</CardTitle>
            <CardDescription>
              Select one role that best describes you
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => handleRoleSelect(role.id)}
                className={`w-full p-4 rounded-lg border-2 border-transparent ${role.bgColor} transition-all duration-200 flex items-center justify-between group`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg bg-white ${role.color}`}>
                    <role.icon className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-foreground">{role.title}</h3>
                    <p className="text-sm text-muted-foreground">{role.description}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Back Button */}
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleBack}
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

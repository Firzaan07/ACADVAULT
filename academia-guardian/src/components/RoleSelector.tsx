import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Shield, Users, GraduationCap } from 'lucide-react';
import { UserRole } from '@/contexts/AuthContext';

interface RoleSelectorProps {
  selectedRole: UserRole | null;
  onRoleSelect: (role: UserRole) => void;
  error?: string;
}

const roles: Array<{ id: UserRole; label: string; description: string; icon: React.ReactNode }> = [
  {
    id: 'admin',
    label: 'Admin',
    description: 'Manage system, users, and organization settings',
    icon: <Shield className="w-8 h-8" />,
  },
  {
    id: 'faculty',
    label: 'Faculty',
    description: 'Manage student records and grades',
    icon: <Users className="w-8 h-8" />,
  },
  {
    id: 'student',
    label: 'Student',
    description: 'View academic records and personal information',
    icon: <GraduationCap className="w-8 h-8" />,
  },
];

export function RoleSelector({ selectedRole, onRoleSelect, error }: RoleSelectorProps) {
  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4">
        {roles.map((role) => (
          <Card
            key={role.id}
            className={`cursor-pointer transition-all ${
              selectedRole === role.id
                ? 'ring-2 ring-primary border-primary'
                : 'hover:border-primary/50'
            }`}
            onClick={() => onRoleSelect(role.id)}
          >
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div
                  className={`p-3 rounded-lg ${
                    selectedRole === role.id ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                  }`}
                >
                  {role.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{role.label}</h3>
                  <p className="text-sm text-muted-foreground">{role.description}</p>
                </div>
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    selectedRole === role.id
                      ? 'bg-primary border-primary'
                      : 'border-muted-foreground/30'
                  }`}
                >
                  {selectedRole === role.id && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  UserCog,
  ClipboardList,
  BookOpen,
  User,
  FileText,
  LogOut,
  ChevronLeft,
} from 'lucide-react';

interface SidebarLink {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const adminLinks: SidebarLink[] = [
  { title: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { title: 'Student Allocation', href: '/admin/students', icon: Users },
  { title: 'Faculty', href: '/admin/faculty', icon: UserCog },
  { title: 'Activity Logs', href: '/admin/logs', icon: ClipboardList },
];

const facultyLinks: SidebarLink[] = [
  { title: 'Dashboard', href: '/faculty/dashboard', icon: LayoutDashboard },
  { title: 'My Students', href: '/faculty/students', icon: Users },
  { title: 'Academic Records', href: '/faculty/records', icon: BookOpen },
];

const studentLinks: SidebarLink[] = [
  { title: 'Dashboard', href: '/student/dashboard', icon: LayoutDashboard },
  { title: 'My Profile', href: '/student/profile', icon: User },
  { title: 'Academic Records', href: '/student/records', icon: FileText },
];

interface DashboardSidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export function DashboardSidebar({ collapsed = false, onToggle }: DashboardSidebarProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const links = user?.role === 'admin' 
    ? adminLinks 
    : user?.role === 'faculty' 
    ? facultyLinks 
    : studentLinks;

  const roleLabel = user?.role === 'admin' 
    ? 'Administrator' 
    : user?.role === 'faculty' 
    ? 'Faculty Member' 
    : 'Student';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className={cn(
      "flex flex-col h-full bg-sidebar border-r border-sidebar-border transition-all duration-300",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border bg-sidebar-background/80 backdrop-blur">
        <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-sidebar-primary shadow-sm">
          <GraduationCap className="w-5 h-5 text-sidebar-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <h2 className="text-sm font-semibold text-sidebar-foreground truncate tracking-tight">Student Data Governance</h2>
            <p className="text-xs text-muted-foreground truncate">Academic Management Suite</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {links.map((link) => {
            const isActive = location.pathname === link.href || 
              (link.href.endsWith('/dashboard') && location.pathname === link.href.replace('/dashboard', ''));
            return (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/70"
                )}
              >
                <link.icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span>{link.title}</span>}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      {/* User Section */}
      <div className="p-4 border-t border-sidebar-border bg-sidebar-background/80">
        <div className={cn(
          "flex items-center gap-3 mb-3",
          collapsed && "justify-center"
        )}>
          <Avatar className="w-9 h-9">
            <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs">
              {user?.name ? getInitials(user.name) : 'U'}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {user?.name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {roleLabel}
              </p>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent",
            collapsed && "justify-center px-2"
          )}
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span className="ml-2">Sign Out</span>}
        </Button>
      </div>
    </div>
  );
}

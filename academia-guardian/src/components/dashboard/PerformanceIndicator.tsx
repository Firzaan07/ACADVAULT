import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface PerformanceIndicatorProps {
  percentage: number;
  title?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function PerformanceIndicator({ 
  percentage, 
  title = 'Performance',
  showLabel = true,
  size = 'md' 
}: PerformanceIndicatorProps) {
  const getStatus = (value: number) => {
    if (value >= 85) return { label: 'Excellent', color: 'bg-green-500', textColor: 'text-green-600' };
    if (value >= 70) return { label: 'Good', color: 'bg-blue-500', textColor: 'text-blue-600' };
    if (value >= 50) return { label: 'Average', color: 'bg-yellow-500', textColor: 'text-yellow-600' };
    return { label: 'Needs Improvement', color: 'bg-destructive', textColor: 'text-destructive' };
  };

  const status = getStatus(percentage);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className={cn(
          size === 'sm' && 'text-sm',
          size === 'md' && 'text-base',
          size === 'lg' && 'text-lg'
        )}>
          {title}
        </CardTitle>
        {showLabel && (
          <CardDescription className={cn("font-medium", status.textColor)}>
            {status.label}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold">{percentage}%</span>
          </div>
          <Progress 
            value={percentage} 
            className="h-2"
          />
        </div>
      </CardContent>
    </Card>
  );
}

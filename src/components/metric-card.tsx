import type { FC, ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from '@/lib/utils';

interface MetricCardProps {
  icon: ReactNode;
  label: string;
  value?: string;
  unit?: string;
  children?: ReactNode;
  className?: string;
}

const MetricCard: FC<MetricCardProps> = ({ icon, label, value, unit, children, className }) => (
  <Card className={cn("text-center transition-shadow duration-300 hover:shadow-glow-primary border-primary/20", className)}>
    <CardHeader className="flex flex-row items-center justify-center space-x-2 pb-2">
      <div className="text-primary">{icon}</div>
      <CardTitle className="text-lg font-medium">{label}</CardTitle>
    </CardHeader>
    <CardContent>
      {children ? (
        children
      ) : (
        <div className="text-4xl font-bold">
          {value}
          {unit && <span className="text-xl font-medium text-muted-foreground ml-1">{unit}</span>}
        </div>
      )}
    </CardContent>
  </Card>
);

export default MetricCard;

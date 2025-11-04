import type { FC, ElementType } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from '@/lib/utils';

interface QualityStatusProps {
  isSafe: boolean;
  icon: ElementType;
  className?: string;
}

export const QualityStatus: FC<QualityStatusProps> = ({ isSafe, icon: Icon, className }) => {
  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Quality Status</CardTitle>
        <Icon className={`h-5 w-5 ${isSafe ? 'text-accent' : 'text-destructive'}`} />
      </CardHeader>
      <CardContent className="flex-1 flex flex-col items-center justify-center">
        <Badge variant={isSafe ? 'default' : 'destructive'} className={`text-lg h-12 px-6 ${isSafe ? 'bg-accent hover:bg-accent/90 text-accent-foreground' : ''}`}>
          {isSafe ? 'SAFE' : 'UNSAFE'}
        </Badge>
        <p className="text-xs text-muted-foreground mt-2">
          Based on current parameters
        </p>
      </CardContent>
    </Card>
  );
};

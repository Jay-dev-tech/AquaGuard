import type { FC, ElementType } from 'react';
import { ArrowUp, ArrowDown, Minus } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ParameterCardProps {
  title: string;
  value: string;
  unit: string;
  icon: ElementType;
  trend: 'up' | 'down' | 'stable';
}

const trendIcons = {
  up: ArrowUp,
  down: ArrowDown,
  stable: Minus,
};

const trendColors = {
  up: "text-red-500",
  down: "text-green-500",
  stable: "text-gray-500",
};

export const ParameterCard: FC<ParameterCardProps> = ({ title, value, unit, icon: Icon, trend }) => {
  const TrendIcon = trendIcons[trend];
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {value} <span className="text-base font-normal text-muted-foreground">{unit}</span>
        </div>
        <div className={cn("text-xs text-muted-foreground flex items-center", trendColors[trend])}>
          <TrendIcon className="h-4 w-4 mr-1" />
          <span>{trend.charAt(0).toUpperCase() + trend.slice(1)}</span>
        </div>
      </CardContent>
    </Card>
  );
};

"use client";

import { useState, useEffect, type FC, useMemo } from 'react';
import { proactiveSystemMaintenance, type ProactiveSystemMaintenanceInput, type ProactiveSystemMaintenanceOutput } from '@/ai/flows/proactive-system-maintenance';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Skeleton } from '../ui/skeleton';
import { Progress } from '../ui/progress';
import { Settings2 } from 'lucide-react';

interface PredictiveMaintenanceSystemProps {
    systemData: ProactiveSystemMaintenanceInput;
}

export const PredictiveMaintenanceSystem: FC<PredictiveMaintenanceSystemProps> = ({ systemData }) => {
    const [prediction, setPrediction] = useState<ProactiveSystemMaintenanceOutput | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const memoizedSystemData = useMemo(() => systemData, [systemData]);

    useEffect(() => {
        const getPrediction = async () => {
            if (!memoizedSystemData) return;
            try {
                setLoading(true);
                const result = await proactiveSystemMaintenance(memoizedSystemData);
                setPrediction(result);
            } catch (e) {
                setError('Failed to get prediction from AI.');
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        getPrediction();
    }, [memoizedSystemData]);

    return (
        <Card>
            <CardHeader>
                <div className="flex items-start justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Settings2 className="h-6 w-6 text-primary" />
                            AI System Maintenance
                        </CardTitle>
                        <CardDescription>Proactive analysis of system components.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {loading && (
                     <div className="space-y-4 pt-2">
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                )}
                {error && <p className="text-destructive pt-2">{error}</p>}
                {!loading && !error && prediction && (
                    <div className="space-y-4">
                        <div className="space-y-2">
                           <div className="flex justify-between items-baseline">
                             <h4 className="font-semibold">AI Prediction</h4>
                             <p className="text-sm text-muted-foreground">Confidence</p>
                           </div>
                            <Progress value={prediction.confidenceLevel * 100} aria-label={`${prediction.confidenceLevel * 100}% confidence`} />
                            <p className="text-right text-lg font-bold text-primary">{(prediction.confidenceLevel * 100).toFixed(0)}%</p>
                        </div>
                        <p className="text-muted-foreground bg-muted/50 p-4 rounded-md border">
                            {prediction.prediction}
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

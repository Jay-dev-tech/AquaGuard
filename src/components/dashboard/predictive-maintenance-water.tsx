"use client";

import { useState, useEffect, type FC, useMemo } from 'react';
import { predictWaterIssues, type PredictWaterIssuesInput, type PredictWaterIssuesOutput } from '@/ai/flows/predict-water-issues';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Skeleton } from '../ui/skeleton';
import { AlertCircle, CheckCircle, Lightbulb, BotMessageSquare } from 'lucide-react';
import { Badge } from '../ui/badge';

interface PredictiveMaintenanceWaterProps {
    historicalData: PredictWaterIssuesInput['historicalData'];
}

export const PredictiveMaintenanceWater: FC<PredictiveMaintenanceWaterProps> = ({ historicalData }) => {
    const [prediction, setPrediction] = useState<PredictWaterIssuesOutput | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const memoizedHistoricalData = useMemo(() => ({ historicalData }), [historicalData]);

    useEffect(() => {
        const getPrediction = async () => {
            try {
                setLoading(true);
                const result = await predictWaterIssues(memoizedHistoricalData);
                setPrediction(result);
            } catch (e) {
                setError('Failed to get prediction from AI.');
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        getPrediction();
    }, [memoizedHistoricalData]);

    return (
        <Card>
            <CardHeader>
                <div className="flex items-start justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <BotMessageSquare className="h-6 w-6 text-primary" />
                            AI Water Quality Prediction
                        </CardTitle>
                        <CardDescription>Potential issues based on historical data.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {loading && (
                    <div className="space-y-4 pt-2">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                )}
                {error && <p className="text-destructive pt-2">{error}</p>}
                {!loading && !error && prediction && (
                    <Accordion type="single" collapsible className="w-full" defaultValue={prediction.predictedIssues.length > 0 ? 'item-0' : undefined}>
                        {prediction.predictedIssues.length > 0 ? prediction.predictedIssues.map((item, index) => (
                            <AccordionItem key={index} value={`item-${index}`}>
                                <AccordionTrigger>
                                    <div className="flex items-center flex-wrap gap-x-3 gap-y-1">
                                        <AlertCircle className="h-5 w-5 text-destructive" />
                                        <span>{item.issue}</span>
                                        <Badge variant="outline">Conf: {(item.confidence * 100).toFixed(0)}%</Badge>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                                        {item.recommendations.map((rec, i) => (
                                            <li key={i} className="flex items-start gap-2">
                                                <Lightbulb className="h-4 w-4 mt-1 shrink-0 text-amber-400" />
                                                <span>{rec}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </AccordionContent>
                            </AccordionItem>
                        )) : (
                            <div className="flex flex-col items-center justify-center text-center p-4 bg-muted/50 rounded-lg">
                                 <CheckCircle className="h-10 w-10 text-accent mb-2" />
                                 <p className="font-semibold">No Issues Predicted</p>
                                 <p className="text-sm text-muted-foreground">System models predict stable water quality.</p>
                            </div>
                        )}
                    </Accordion>
                )}
            </CardContent>
        </Card>
    );
};

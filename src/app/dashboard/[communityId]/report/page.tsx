
'use client';

import { useState, useEffect, useRef } from 'react';
import { onValue, ref } from 'firebase/database';
import { database } from '@/lib/firebase';
import {
  getSystemData,
  HistoricalData,
  WATER_QUALITY_THRESHOLDS,
  generateInitialData,
  type ParameterData,
  type SystemData,
} from '@/lib/data';
import { predictWaterIssues, type PredictWaterIssuesOutput } from '@/ai/flows/predict-water-issues';
import {
  proactiveSystemMaintenance,
  type ProactiveSystemMaintenanceOutput,
} from '@/ai/flows/proactive-system-maintenance';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, FileText, Droplets, Thermometer, Waves, FlaskConical, BotMessageSquare, Settings2 } from 'lucide-react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { saveAs } from 'file-saver';

const ReportSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mb-8">
    <h2 className="text-2xl font-bold border-b pb-2 mb-4">{title}</h2>
    {children}
  </section>
);

const ReportItem = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex justify-between py-2 border-b border-dashed">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-semibold text-right">{value}</span>
  </div>
);

export default function ReportPage({ params: { communityId } }: { params: { communityId: string } }) {
  const [realtimeData, setRealtimeData] = useState<ParameterData>(generateInitialData());
  const [systemData, setSystemData] = useState<SystemData | null>(null);
  const [waterPrediction, setWaterPrediction] = useState<PredictWaterIssuesOutput | null>(null);
  const [systemPrediction, setSystemPrediction] = useState<ProactiveSystemMaintenanceOutput | null>(
    null
  );
  const [pumpStatus, setPumpStatus] = useState<string>('OFF');
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const communityName = communityId.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());

  useEffect(() => {
    setLoading(true);

    const realtimeDataRef = ref(database, `communities/${communityId}/realtime-data`);
    const commandsRef = ref(database, `communities/${communityId}/commands`);

    const unsubRealtime = onValue(realtimeDataRef, snapshot => {
      if (snapshot.exists()) {
        setRealtimeData(snapshot.val());
      }
    });

    const unsubCommands = onValue(commandsRef, snapshot => {
      if (snapshot.exists()) {
        setPumpStatus(snapshot.val().pump_status || 'OFF');
      }
    });
    
    const sysData = getSystemData();
    setSystemData(sysData);

    const fetchAIPredictions = async () => {
      try {
        const [waterRes, systemRes] = await Promise.all([
          predictWaterIssues({ historicalData: HistoricalData }),
          proactiveSystemMaintenance(sysData),
        ]);
        setWaterPrediction(waterRes);
        setSystemPrediction(systemRes);
      } catch (error) {
        console.error("Failed to fetch AI predictions", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAIPredictions();

    return () => {
      unsubRealtime();
      unsubCommands();
    };
  }, [communityId]);

  const handleDownload = async () => {
    if (reportRef.current) {
      setDownloading(true);
      try {
        const htmlContent = `
          <html>
            <head>
              <style>
                body { font-family: 'Times New Roman', Times, serif; font-size: 12pt; }
                h1 { font-size: 22pt; font-weight: bold; }
                h2 { font-size: 16pt; font-weight: bold; border-bottom: 1px solid #000; padding-bottom: 4px; margin-top: 24px; margin-bottom: 12px; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
                th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; }
                .section-title { font-size: 14pt; font-weight: bold; margin-bottom: 8px; }
                .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-weight: bold; color: white; }
                .safe { background-color: #10B981; }
                .unsafe { background-color: #EF4444; }
                .ai-card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 16px; }
                .ai-title { font-weight: bold; margin-bottom: 8px; }
              </style>
            </head>
            <body>
              ${reportRef.current.innerHTML}
            </body>
          </html>
        `;
        
        const response = await fetch('/api/generate-docx', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ htmlContent }),
        });

        if (!response.ok) {
          throw new Error(`Server error: ${response.statusText}`);
        }
        
        const blob = await response.blob();
        saveAs(blob, `${communityName}_Water_Report_${format(new Date(), 'yyyy-MM-dd')}.docx`);
        toast({ title: 'Success', description: 'Report download started.' });

      } catch (error) {
        console.error("Failed to generate DOCX", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not generate report.' });
      } finally {
        setDownloading(false);
      }
    }
  };
  
  const isSafe =
    realtimeData.ph >= WATER_QUALITY_THRESHOLDS.ph.min &&
    realtimeData.ph <= WATER_QUALITY_THRESHOLDS.ph.max &&
    realtimeData.turbidity <= WATER_QUALITY_THRESHOLDS.turbidity.max &&
    realtimeData.tds <= WATER_QUALITY_THRESHOLDS.tds.max;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FileText />
            Comprehensive Report: {communityName}
          </h1>
          <p className="text-muted-foreground">
            Generated on {format(new Date(), 'PPP p')}
          </p>
        </div>
        <Button onClick={handleDownload} disabled={loading || downloading}>
          <Download className="mr-2 h-4 w-4" />
          {downloading ? 'Generating...' : 'Download as .DOCX'}
        </Button>
      </div>
      
      {loading ? (
         <Card>
            <CardHeader>
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
            </CardContent>
         </Card>
      ) : (
        <Card>
          <div ref={reportRef}>
            <CardHeader className="bg-muted/30">
              <CardTitle>Water System Status Report</CardTitle>
              <CardDescription>An overview of water quality and system health for {communityName}.</CardDescription>
            </CardHeader>

            <CardContent className="p-6">
               <div className="grid md:grid-cols-2 gap-8">
                  {/* Left Column */}
                  <div>
                    <ReportSection title="Water Quality Summary">
                        <ReportItem label="Overall Status" value={<Badge className={cn("text-base", isSafe ? 'bg-accent text-accent-foreground' : 'bg-destructive text-destructive-foreground')}>{isSafe ? 'SAFE' : 'UNSAFE'}</Badge>} />
                        <ReportItem label={<div className='flex items-center gap-2'><FlaskConical size={16} className='text-muted-foreground' /> pH Level</div>} value={realtimeData.ph.toFixed(2)} />
                        <ReportItem label={<div className='flex items-center gap-2'><Waves size={16} className='text-muted-foreground' /> Turbidity</div>} value={`${realtimeData.turbidity.toFixed(2)} NTU`} />
                        <ReportItem label={<div className='flex items-center gap-2'><Droplets size={16} className='text-muted-foreground' /> Total Dissolved Solids</div>} value={`${realtimeData.tds.toFixed(0)} ppm`} />
                        <ReportItem label={<div className='flex items-center gap-2'><Thermometer size={16} className='text-muted-foreground' /> Temperature</div>} value={`${realtimeData.temperature.toFixed(1)} °C`} />
                    </ReportSection>
                    
                     <ReportSection title="Borehole & Pump System">
                       {systemData && (
                          <>
                            <ReportItem label="Water Level in Tank" value={`${(realtimeData.waterLevel * 100).toFixed(0)}%`} />
                            <ReportItem label="Pump Status" value={<Badge variant={pumpStatus === 'ON' ? 'default' : 'secondary'}>{pumpStatus}</Badge>} />
                            <ReportItem label="Pump Temperature" value={`${systemData.temperature}°C`} />
                            <ReportItem label="Flow Rate" value={`${systemData.flowRate} L/min`} />
                            <ReportItem label="System Pressure" value={`${systemData.pressure} bar`} />
                          </>
                       )}
                    </ReportSection>
                  </div>

                  {/* Right Column */}
                  <div>
                      <ReportSection title="AI-Powered Analysis">
                         <div className='space-y-4'>
                            {waterPrediction?.predictedIssues?.length ? (
                                <div className="ai-card">
                                  <h3 className="ai-title flex items-center gap-2"><BotMessageSquare size={18}/> Water Quality Prediction</h3>
                                  <ul className="list-disc pl-5 text-sm space-y-1">
                                    {waterPrediction.predictedIssues.map(issue => (
                                      <li key={issue.issue}><strong>{issue.issue}:</strong> {issue.recommendations.join(' ')} (Confidence: {(issue.confidence * 100).toFixed(0)}%)</li>
                                    ))}
                                  </ul>
                                </div>
                            ) : (
                               <div className="ai-card">
                                  <h3 className="ai-title flex items-center gap-2"><BotMessageSquare size={18}/> Water Quality Prediction</h3>
                                  <p className="text-sm text-muted-foreground">No immediate water quality issues are predicted based on historical data.</p>
                               </div>
                            )}

                             {systemPrediction && (
                                <div className="ai-card">
                                    <h3 className="ai-title flex items-center gap-2"><Settings2 size={18}/> System Maintenance Prediction</h3>
                                    <p className="text-sm">{systemPrediction.prediction}</p>
                                    <p className="text-xs text-muted-foreground mt-2">Confidence: {(systemPrediction.confidenceLevel * 100).toFixed(0)}%</p>
                                </div>
                            )}
                         </div>
                      </ReportSection>
                  </div>
               </div>
            </CardContent>
          </div>
        </Card>
      )}
    </div>
  );
}

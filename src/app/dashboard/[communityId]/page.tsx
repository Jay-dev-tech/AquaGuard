
'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { onValue, ref } from 'firebase/database';
import { database } from '@/lib/firebase';
import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { ParameterCard } from "@/components/dashboard/parameter-card";
import {
  getChartData,
  WATER_QUALITY_THRESHOLDS,
  getSystemData,
  HistoricalData,
  type ParameterData,
  type ChartDataPoint,
  generateInitialData,
} from "@/lib/data";
import {
  Droplets,
  Thermometer,
  Waves,
  FlaskConical,
  ShieldCheck,
  ShieldAlert,
  BellRing,
} from "lucide-react";
import { QualityStatus } from "@/components/dashboard/quality-status";
import { QualityChart } from "@/components/dashboard/quality-chart";
import { PredictiveMaintenanceWater } from "@/components/dashboard/predictive-maintenance-water";
import { PredictiveMaintenanceSystem } from "@/components/dashboard/predictive-maintenance-system";
import { SmsAlertsCard } from "@/components/dashboard/sms-alerts-card";
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

const WaterTank3D = dynamic(
  () => import('@/components/dashboard/water-tank-3d').then(mod => mod.WaterTank3D),
  { 
    ssr: false,
    loading: () => <Skeleton className="h-[430px]" />
  }
);


export default function DashboardPage({ params: { communityId } }: { params: { communityId: string } }) {
  const { toast } = useToast();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [realtimeData, setRealtimeData] = useState<ParameterData>(generateInitialData());
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [isLive, setIsLive] = useState(false);
  const isMobile = useIsMobile();
  const systemData = getSystemData();

  useEffect(() => {
    const communityName = communityId.replace('-', ' ');
    toast({
      title: `Switched to ${communityName.charAt(0).toUpperCase() + communityName.slice(1)}`,
      description: `Now viewing live data for ${communityName}.`,
    });
  }, [communityId, toast]);

  useEffect(() => {
    // Reset data when communityId changes to avoid showing old data
    setRealtimeData(generateInitialData());
    setChartData(getChartData(communityId));
    setIsLive(false);

    // Set up a listener to the specific community's data in Firebase
    const realtimeDataRef = ref(database, `communities/${communityId}/realtime-data`);
    const unsubscribe = onValue(realtimeDataRef, (snapshot) => {
      if (snapshot.exists()) {
        setRealtimeData(snapshot.val());
        setIsLive(true);
      } else {
        // If no data exists for this community, set to initial state
        setRealtimeData(generateInitialData());
        setIsLive(false);
      }
    });

    // Clean up the listener on component unmount or when communityId changes
    return () => {
      unsubscribe();
    };
  }, [communityId]);

  const isSafe =
    realtimeData.ph >= WATER_QUALITY_THRESHOLDS.ph.min &&
    realtimeData.ph <= WATER_QUALITY_THRESHOLDS.ph.max &&
    realtimeData.turbidity <= WATER_QUALITY_THRESHOLDS.turbidity.max &&
    realtimeData.tds <= WATER_QUALITY_THRESHOLDS.tds.max;
  
  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };
  
  const sidebarIsActuallyCollapsed = isSidebarCollapsed || isMobile;

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <Sidebar isCollapsed={sidebarIsActuallyCollapsed} />
      <div className={cn(
        "flex flex-1 flex-col transition-all duration-300 ease-in-out",
        !sidebarIsActuallyCollapsed ? "md:ml-64" : "md:ml-16"
      )}>
        <Header toggleSidebar={toggleSidebar} communityId={communityId} isLive={isLive} />
        <main className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              <ParameterCard
                title="pH Level"
                value={realtimeData.ph.toFixed(1)}
                unit=""
                icon={FlaskConical}
                trend={realtimeData.phTrend}
              />
              <ParameterCard
                title="Turbidity"
                value={realtimeData.turbidity.toFixed(1)}
                unit="NTU"
                icon={Waves}
                trend={realtimeData.turbidityTrend}
              />
              <ParameterCard
                title="TDS"
                value={realtimeData.tds.toFixed(0)}
                unit="ppm"
                icon={Droplets}
                trend={realtimeData.tdsTrend}
              />
              <ParameterCard
                title="Temperature"
                value={realtimeData.temperature.toFixed(1)}
                unit="°C"
                icon={Thermometer}
                trend={realtimeData.temperatureTrend}
              />
              <QualityStatus
                isSafe={isSafe}
                icon={isSafe ? ShieldCheck : ShieldAlert}
              />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <QualityChart data={chartData} />
            </div>
            <WaterTank3D level={realtimeData.waterLevel} />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <PredictiveMaintenanceWater
              historicalData={HistoricalData}
            />
            <PredictiveMaintenanceSystem
              systemData={systemData}
            />
          </div>
          
          <div>
            <SmsAlertsCard icon={BellRing} />
          </div>
        </main>
      </div>
    </div>
  );
}

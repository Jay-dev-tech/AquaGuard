
'use client';

import { useState, useEffect } from 'react';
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
  writeRealtimeData,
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
import { WaterTank3D } from "@/components/dashboard/water-tank-3d";
import { PredictiveMaintenanceWater } from "@/components/dashboard/predictive-maintenance-water";
import { PredictiveMaintenanceSystem } from "@/components/dashboard/predictive-maintenance-system";
import { SmsAlertsCard } from "@/components/dashboard/sms-alerts-card";
import { Skeleton } from '@/components/ui/skeleton';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

export default function Home() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [realtimeData, setRealtimeData] = useState<ParameterData>(generateInitialData());
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const isMobile = useIsMobile();
  const systemData = getSystemData();

  useEffect(() => {
    // Set initial chart data
    setChartData(getChartData());
    
    // Set up a listener to Firebase Realtime Database
    const realtimeDataRef = ref(database, 'realtime-data');
    const unsubscribe = onValue(realtimeDataRef, (snapshot) => {
      if (snapshot.exists()) {
        setRealtimeData(snapshot.val());
      } else {
        // First time run, write initial data
        writeRealtimeData();
      }
      setLoading(false);
    });

    // Simulate an ESP32 device sending data every 5 seconds
    const interval = setInterval(() => {
        writeRealtimeData();
    }, 5000);

    // Clean up the listener and interval on component unmount
    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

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
        <Header toggleSidebar={toggleSidebar} />
        <main className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {loading ? (
              <>
                  <Skeleton className="h-[125px] w-full rounded-lg" />
                  <Skeleton className="h-[125px] w-full rounded-lg" />
                  <Skeleton className="h-[125px] w-full rounded-lg" />
                  <Skeleton className="h-[125px] w-full rounded-lg" />
                  <Skeleton className="h-[125px] w-full rounded-lg sm:col-span-2 lg:col-span-1 xl:col-span-1" />
              </>
            ) : (
              <>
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
                  className="sm:col-span-2 lg:col-span-1 xl:col-span-1"
                />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <QualityChart data={chartData} />
            </div>
            <WaterTank3D level={realtimeData?.waterLevel ?? 0} />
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

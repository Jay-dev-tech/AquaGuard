'use client';

import { useState } from 'react';
import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { ParameterCard } from "@/components/dashboard/parameter-card";
import {
  getRealtimeData,
  getChartData,
  WATER_QUALITY_THRESHOLDS,
  getSystemData,
  HistoricalData,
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

export default function Home() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const realtimeData = getRealtimeData();
  const chartData = getChartData();
  const systemData = getSystemData();

  const isSafe =
    realtimeData.ph >= WATER_QUALITY_THRESHOLDS.ph.min &&
    realtimeData.ph <= WATER_QUALITY_THRESHOLDS.ph.max &&
    realtimeData.turbidity <= WATER_QUALITY_THRESHOLDS.turbidity.max &&
    realtimeData.tds <= WATER_QUALITY_THRESHOLDS.tds.max;
  
  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar isCollapsed={isSidebarCollapsed} />
      <div className="flex flex-1 flex-col">
        <Header toggleSidebar={toggleSidebar} />
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-5">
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

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <QualityChart data={chartData} />
            </div>
            <WaterTank3D level={realtimeData.waterLevel} />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <PredictiveMaintenanceWater
              historicalData={HistoricalData}
            />
            <PredictiveMaintenanceSystem
              systemData={systemData}
            />
          </div>
          
          <div className="mt-6">
            <SmsAlertsCard icon={BellRing} />
          </div>
        </main>
      </div>
    </div>
  );
}
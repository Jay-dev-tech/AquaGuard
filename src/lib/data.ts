
import { subHours, format } from 'date-fns';
import { database } from './firebase';
import { ref, set } from 'firebase/database';

export type ParameterData = {
  ph: number;
  turbidity: number;
  tds: number;
  temperature: number;
  waterLevel: number;
  phTrend: 'up' | 'down' | 'stable';
  turbidityTrend: 'up' | 'down' | 'stable';
  tdsTrend: 'up' | 'down' | 'stable';
  temperatureTrend: 'up' | 'down' | 'stable';
};

export const WATER_QUALITY_THRESHOLDS = {
  ph: { min: 6.5, max: 8.5 },
  turbidity: { max: 5 },
  tds: { max: 500 },
};

// Generates a single point of somewhat realistic data
const generateNewDataPoint = (communityId: string = 'community-1'): ParameterData => {
  const now = new Date();
  // Fluctuate values based on time to simulate daily cycles
  const hour = now.getHours();
  const minute = now.getMinutes();
  const second = now.getSeconds();
  const timeFactor = hour + minute / 60 + second / 3600;

  // Add some variation per community
  const communityOffset = communityId === 'community-2' ? 0.2 : 0;
  const communityTdsOffset = communityId === 'community-2' ? 50 : 0;

  const ph = 7.5 + Math.sin(timeFactor * (Math.PI / 12)) * 0.5 + communityOffset; // Sin wave over 24h
  const turbidity = 2.5 + Math.cos(timeFactor * (Math.PI / 6)) * 2 - communityOffset; // Cos wave peaking twice a day
  const tds = 300 + Math.sin(timeFactor * (Math.PI / 24)) * 50 + communityTdsOffset;
  const temperature = 22 + Math.cos(timeFactor * (Math.PI / 12)) * 3;
  const waterLevel = 0.65 + Math.sin(timeFactor * (Math.PI / 8)) * 0.2; // Simulates usage

  // Simple trend logic
  const prevTimeFactor = hour + minute / 60 + (second - 5) / 3600;
  const prevPh = 7.5 + Math.sin(prevTimeFactor * (Math.PI / 12)) * 0.5 + communityOffset;
  const prevTurbidity = 2.5 + Math.cos(prevTimeFactor * (Math.PI / 6)) * 2 - communityOffset;
  const prevTds = 300 + Math.sin(prevTimeFactor * (Math.PI / 24)) * 50 + communityTdsOffset;
  const prevTemperature = 22 + Math.cos(prevTimeFactor * (Math.PI / 12)) * 3;

  const getTrend = (current: number, prev: number) => {
    if (current > prev) return 'up';
    if (current < prev) return 'down';
    return 'stable';
  }

  return {
    ph,
    turbidity: Math.max(0.1, turbidity), // Ensure non-negative
    tds,
    temperature,
    waterLevel: Math.max(0.05, Math.min(0.95, waterLevel)), // Clamp between 5% and 95%
    phTrend: getTrend(ph, prevPh),
    turbidityTrend: getTrend(turbidity, prevTurbidity),
    tdsTrend: getTrend(tds, prevTds),
    temperatureTrend: getTrend(temperature, prevTemperature),
  };
};

export const generateInitialData = (): ParameterData => {
    return {
        ph: 0,
        turbidity: 0,
        tds: 0,
        temperature: 0,
        waterLevel: 0,
        phTrend: 'stable',
        turbidityTrend: 'stable',
        tdsTrend: 'stable',
        temperatureTrend: 'stable',
    }
}


export type ChartDataPoint = {
  time: string;
  pH: number;
  Turbidity: number;
  TDS: number;
};

// Generates data for the last 24 hours
export const getChartData = (communityId: string = 'community-1'): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  const now = new Date();
  
  // Add some variation per community
  const communityOffset = communityId === 'community-2' ? 0.2 : 0;
  const communityTdsOffset = communityId === 'community-2' ? 50 : 0;

  for (let i = 24; i >= 0; i--) {
    const date = subHours(now, i);
    const timeFactor = date.getHours() + date.getMinutes() / 60;
    
    data.push({
      time: format(date, 'HH:00'),
      pH: 7.5 + Math.sin(timeFactor * (Math.PI / 12)) * 0.5 + (Math.random() - 0.5) * 0.2 + communityOffset,
      Turbidity: Math.max(0.2, 2.5 + Math.cos(timeFactor * (Math.PI / 6)) * 2 + (Math.random() - 0.5) * 0.5 - communityOffset),
      TDS: 300 + Math.sin(timeFactor * (Math.PI / 24)) * 50 + (Math.random() - 0.5) * 20 + communityTdsOffset,
    });
  }
  return data;
};

export const HistoricalData = (() => {
    const data = [];
    const now = new Date();
    for (let i = 10; i >= 0; i--) {
        const timestamp = subHours(now, i * 6).toISOString(); // every 6 hours
        const timeFactor = new Date(timestamp).getHours();
        data.push({
            timestamp,
            ph: 7.5 + Math.sin(timeFactor * (Math.PI / 12)) * (0.5 + i * 0.02), // pH slowly drifting
            turbidity: Math.max(0.2, 2.5 + Math.cos(timeFactor * (Math.PI / 6)) * 2 + (i*0.1)), // Turbidity slightly increasing
            tds: 300 + Math.sin(timeFactor * (Math.PI / 24)) * 50,
            temperature: 22 + Math.cos(timeFactor * (Math.PI / 12)) * 3,
        });
    }
    return data;
})();

export type SystemData = {
    temperature: number;
    flowRate: number;
    pressure: number;
    pumpActivity: string;
};

export const getSystemData = (): SystemData => ({
    temperature: 45.5,
    flowRate: 50.2,
    pressure: 3.5,
    pumpActivity: "Pump operating at 90% capacity. Minor vibrations detected in last cycle.",
});

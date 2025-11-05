import { subDays, format } from 'date-fns';

export type HistoryDataPoint = {
  id: string;
  timestamp: string;
  ph: number;
  turbidity: number;
  tds: number;
  temperature: number;
  status: 'Safe' | 'Warning' | 'Unsafe';
};

// Generates somewhat realistic historical data for a given community
export const getHistoryDataForCommunity = (communityId: string): HistoryDataPoint[] => {
  const data: HistoryDataPoint[] = [];
  const now = new Date();
  
  // Use a seed based on the communityId for deterministic randomness
  let seed = communityId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const random = () => {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };

  const communityOffsetPh = random() * 0.5 - 0.25; // -0.25 to +0.25
  const communityOffsetTds = random() * 100 - 50; // -50 to +50
  
  for (let i = 0; i < 90; i++) { // 90 days of data
    const date = subDays(now, i);
    const timeFactor = date.getHours() + date.getMinutes() / 60;
    
    const ph = 7.5 + Math.sin(timeFactor * (Math.PI / 12) + i) * 0.5 + communityOffsetPh + (random() - 0.5) * 0.2;
    const turbidity = Math.max(0.2, 2.5 + Math.cos(timeFactor * (Math.PI / 6) + i) * 2 + (random() - 0.5) * 1.5);
    const tds = 300 + Math.sin(timeFactor * (Math.PI / 24) + i) * 50 + communityOffsetTds + (random() - 0.5) * 40;
    const temperature = 22 + Math.cos(timeFactor * (Math.PI / 12)) * 3 + (random() - 0.5) * 2;

    let status: 'Safe' | 'Warning' | 'Unsafe' = 'Safe';
    if (ph < 6.5 || ph > 8.5 || turbidity > 5 || tds > 500) {
      status = 'Unsafe';
    } else if (ph < 6.8 || ph > 8.2 || turbidity > 3.5 || tds > 450) {
      status = 'Warning';
    }

    data.push({
      id: `reading-${i}`,
      timestamp: date.toISOString(),
      ph: parseFloat(ph.toFixed(2)),
      turbidity: parseFloat(turbidity.toFixed(2)),
      tds: parseFloat(tds.toFixed(0)),
      temperature: parseFloat(temperature.toFixed(1)),
      status,
    });
  }
  return data;
};

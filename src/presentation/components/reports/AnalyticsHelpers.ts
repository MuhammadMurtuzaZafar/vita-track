import { DailyStats } from '../../../types/reports';

/**
 * Calculate the moving average of adherence rates
 */
export const calculateMovingAverage = (data: DailyStats[], window: number = 7): number[] => {
  if (data.length === 0) return [];
  
  return data.map((_, index) => {
    if (index < window - 1) {
      // Not enough data points for full window
      const available = data.slice(0, index + 1);
      return available.reduce((sum, d) => sum + d.adherenceRate, 0) / available.length;
    }
    
    // Calculate average of last 'window' days
    const windowData = data.slice(index - window + 1, index + 1);
    return windowData.reduce((sum, d) => sum + d.adherenceRate, 0) / window;
  });
};

/**
 * Find streaks in adherence data where adherence is >= 80%
 */
export const findStreaks = (data: DailyStats[]) => {
  let currentStreak = 0;
  let longestStreak = 0;
  let currentStreakStart = -1;
  let longestStreakStart = -1;
  let longestStreakEnd = -1;

  data.forEach((day, index) => {
    if (day.adherenceRate >= 80) {
      if (currentStreak === 0) {
        currentStreakStart = index;
      }
      currentStreak++;
      
      if (currentStreak > longestStreak) {
        longestStreak = currentStreak;
        longestStreakStart = currentStreakStart;
        longestStreakEnd = index;
      }
    } else {
      currentStreak = 0;
    }
  });

  return {
    longestStreak,
    longestStreakStart,
    longestStreakEnd
  };
};

/**
 * Get trend direction and insights about adherence improvements
 */
export const getTrendInsights = (data: DailyStats[]) => {
  if (data.length < 3) return { direction: 'neutral', percentage: 0 };
  
  const firstHalf = data.slice(0, Math.floor(data.length / 2));
  const secondHalf = data.slice(Math.floor(data.length / 2));
  
  const firstHalfAvg = firstHalf.reduce((sum, d) => sum + d.adherenceRate, 0) / firstHalf.length;
  const secondHalfAvg = secondHalf.reduce((sum, d) => sum + d.adherenceRate, 0) / secondHalf.length;
  
  const change = secondHalfAvg - firstHalfAvg;
  const percentage = firstHalfAvg > 0 ? (change / firstHalfAvg) * 100 : 0;
  
  let direction = 'neutral';
  if (percentage > 5) direction = 'improving';
  if (percentage < -5) direction = 'declining';
  
  return { direction, percentage };
};

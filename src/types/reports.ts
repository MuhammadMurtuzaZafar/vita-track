/**
 * Represents daily medication adherence statistics
 */
export interface DailyStats {
  date: string;
  totalScheduled: number;
  totalTaken: number;
  totalMissed: number;
  adherenceRate: number;
  medications: Array<{
    id: string;
    name: string;
    scheduled: number;
    taken: number;
    missed: number;
    adherenceRate: number;
  }>;
}

/**
 * Represents monthly aggregated adherence statistics
 */
export interface MonthlyStats {
  month: string;
  year: number;
  totalScheduled: number;
  totalTaken: number;
  totalMissed: number;
  adherenceRate: number;
  daysWithData: number;
}

/**
 * Insight type for adherence reports
 */
export interface Insight {
  type: string;
  title: string;
  value: string;
  description: string;
  icon: string;
  color: string;
}

/**
 * Type for report period selection
 */
export type ReportPeriod = 'week' | 'month' | '3months' | '6months';

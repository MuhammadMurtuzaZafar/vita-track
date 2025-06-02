import { Medication, IntakeRecord } from '../../../core/store/medicationStore';
import { DailyStats, Insight, MonthlyStats } from '../../../types/reports';

/**
 * Calculate daily stats for the selected period
 */
export const calculatePeriodStats = (
  medications: Medication[],
  intakeRecords: IntakeRecord[],
  selectedPeriod: string,
  selectedMedicationId: string | null
): DailyStats[] => {
  if (medications.length === 0 || intakeRecords.length === 0) return [];

  // Determine date range based on period
  const endDate = new Date();
  const startDate = new Date();

  switch (selectedPeriod) {
    case 'week':
      startDate.setDate(startDate.getDate() - 6);
      break;
    case 'month':
      startDate.setDate(startDate.getDate() - 29);
      break;
    case '3months':
      startDate.setMonth(startDate.getMonth() - 3);
      break;
    case '6months':
      startDate.setMonth(startDate.getMonth() - 6);
      break;
  }

  // Reset time to start of day
  startDate.setHours(0, 0, 0, 0);
  endDate.setHours(23, 59, 59, 999);

  const stats: DailyStats[] = [];
  const days = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);

  // For each day in the period
  for (let i = 0; i <= days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];

    // Filter records for this day
    // Use the date property directly since it's already in YYYY-MM-DD format
    const dayRecords = intakeRecords.filter(record => {
      return record.date === dateStr;
    });
    
    // Include all days in the period, even if no records
    // This ensures we have complete data for the chart

    // If filtering by medication, only include specific medication
    const filteredRecords = selectedMedicationId && selectedMedicationId !== 'all'
      ? dayRecords.filter(record => record.medicationId === selectedMedicationId)
      : dayRecords;
    
    // Create stats entry even if there are no records after filtering
    // This ensures continuous data for the chart

    const totalScheduled = filteredRecords.length;
    const totalTaken = filteredRecords.filter(record => record.status === 'taken').length;
    const totalMissed = filteredRecords.filter(record => record.status === 'missed').length;
    const adherenceRate = totalScheduled > 0 ? (totalTaken / totalScheduled) * 100 : 0;

    // Calculate per-medication stats
    const medicationProgress = medications
      .filter(med => selectedMedicationId ? med.id === selectedMedicationId : true)
      .map(med => {
        const medRecords = filteredRecords.filter(record => record.medicationId === med.id);
        const medTaken = medRecords.filter(record => record.status === 'taken').length;
        const medTotal = medRecords.length;
        
        return {
          id: med.id,
          name: med.name,
          scheduled: medTotal,
          taken: medTaken,
          missed: medRecords.filter(record => record.status === 'missed').length,
          adherenceRate: medTotal > 0 ? (medTaken / medTotal) * 100 : 0
        };
      });

    stats.push({
      date: dateStr,
      totalScheduled,
      totalTaken,
      totalMissed,
      adherenceRate,
      medications: medicationProgress
    });
  }

  return stats;
};

/**
 * Calculate monthly aggregated stats
 */
export const calculateMonthlyStats = (
  medications: Medication[],
  intakeRecords: IntakeRecord[],
  selectedMedicationId: string | null
): MonthlyStats[] => {
  if (medications.length === 0 || intakeRecords.length === 0) return [];

  const monthsMap = new Map<string, MonthlyStats>();
  const dailyStats = calculatePeriodStats(medications, intakeRecords, '6months', selectedMedicationId);

  dailyStats.forEach(day => {
    const date = new Date(day.date);
    const monthKey = date.toLocaleString('en-US', { month: 'long' });
    const year = date.getFullYear();
    const key = `${monthKey}-${year}`;

    if (!monthsMap.has(key)) {
      monthsMap.set(key, {
        month: monthKey,
        year,
        totalScheduled: 0,
        totalTaken: 0,
        totalMissed: 0,
        adherenceRate: 0,
        daysWithData: 0
      });
    }

    const monthData = monthsMap.get(key)!;
    monthData.totalScheduled += day.totalScheduled;
    monthData.totalTaken += day.totalTaken;
    monthData.totalMissed += day.totalMissed;
    monthData.daysWithData += 1;
  });

  // Calculate adherence rates
  Array.from(monthsMap.values()).forEach(month => {
    month.adherenceRate = month.totalScheduled > 0 ? 
      (month.totalTaken / month.totalScheduled) * 100 : 0;
  });

  return Array.from(monthsMap.values()).sort((a, b) => 
    b.year - a.year || new Date(`${b.month} 1, ${b.year}`).getMonth() - new Date(`${a.month} 1, ${a.year}`).getMonth()
  );
};

/**
 * Calculate insights and achievements from adherence data
 */
export const calculateInsights = (
  medications: Medication[],
  intakeRecords: IntakeRecord[],
  dailyStats: DailyStats[]
): Insight[] => {
  if (dailyStats.length === 0) return [];

  const insights: Insight[] = [];
  const totalAdherence = dailyStats.reduce((sum, day) => sum + day.adherenceRate, 0) / dailyStats.length;

  // Best performing medication
  const medicationStats = medications.map(med => {
    const medRecords = intakeRecords.filter(r => r.medicationId === med.id);
    // Filter out pending records for more accurate adherence calculation
    const completedRecords = medRecords.filter(r => r.status !== 'pending');
    const taken = completedRecords.filter(r => r.status === 'taken').length;
    const total = completedRecords.length;
    return {
      medication: med,
      adherence: total > 0 ? (taken / total) * 100 : 0,
      total
    };
  }).filter(m => m.total > 0).sort((a, b) => b.adherence - a.adherence);

  if (medicationStats.length > 0) {
    insights.push({
      type: 'best_medication',
      title: 'Best Adherence',
      value: `${medicationStats[0].adherence.toFixed(0)}%`,
      description: `${medicationStats[0].medication.name} has your highest adherence rate`,
      icon: 'trophy-outline',
      color: 'text-yellow-500'
    });
  }

  // Perfect days streak
  const perfectDays = dailyStats.filter(day => day.adherenceRate === 100).length;
  if (perfectDays > 0) {
    insights.push({
      type: 'perfect_days',
      title: 'Perfect Days',
      value: perfectDays.toString(),
      description: `${perfectDays} ${perfectDays === 1 ? 'day' : 'days'} with 100% adherence`,
      icon: 'checkmark-circle-outline',
      color: 'text-green-500'
    });
  }

  // Overall adherence level
  if (totalAdherence > 0) {
    let adherenceLabel = '';
    let adherenceIcon = '';
    let adherenceColor = '';

    if (totalAdherence >= 90) {
      adherenceLabel = 'Excellent';
      adherenceIcon = 'star-outline';
      adherenceColor = 'text-green-500';
    } else if (totalAdherence >= 70) {
      adherenceLabel = 'Good';
      adherenceIcon = 'thumbs-up-outline';
      adherenceColor = 'text-blue-500';
    } else if (totalAdherence >= 50) {
      adherenceLabel = 'Fair';
      adherenceIcon = 'hand-left-outline';
      adherenceColor = 'text-yellow-500';
    } else {
      adherenceLabel = 'Needs Improvement';
      adherenceIcon = 'fitness-outline';
      adherenceColor = 'text-red-500';
    }

    insights.push({
      type: 'adherence_level',
      title: 'Adherence Level',
      value: adherenceLabel,
      description: `${totalAdherence.toFixed(0)}% overall medication adherence`,
      icon: adherenceIcon,
      color: adherenceColor
    });
  }

  // Week-over-week improvement
  if (dailyStats.length >= 14) {
    const lastWeek = dailyStats.slice(-7);
    const previousWeek = dailyStats.slice(-14, -7);
    
    const lastWeekAdherence = lastWeek.reduce((sum, day) => sum + day.adherenceRate, 0) / lastWeek.length;
    const previousWeekAdherence = previousWeek.reduce((sum, day) => sum + day.adherenceRate, 0) / previousWeek.length;
    
    const improvement = lastWeekAdherence - previousWeekAdherence;
    
    if (Math.abs(improvement) >= 5) {
      insights.push({
        type: 'trend',
        title: improvement > 0 ? 'Improving Trend' : 'Declining Trend',
        value: `${Math.abs(improvement).toFixed(0)}%`,
        description: `${improvement > 0 ? 'Better' : 'Lower'} than last week`,
        icon: improvement > 0 ? 'trending-up-outline' : 'trending-down-outline',
        color: improvement > 0 ? 'text-green-500' : 'text-red-500'
      });
    }
  }

  return insights;
};

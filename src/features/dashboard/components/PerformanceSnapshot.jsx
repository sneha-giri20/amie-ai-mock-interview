import { useState } from 'react';
import StatCard from '../../../components/shared/StatCard';
import { cn } from '../../../lib/utils';
import { Trophy, Clock, Target, HelpCircle, Calendar } from 'lucide-react';

/**
 * Performance snapshot — monthly-scoped key metrics.
 * Compact, clean blocks with real, accurate practice time calculated directly from completed sessions.
 */
export default function PerformanceSnapshot({ 
  historyData = [], 
  monthlyData,
  allTimeData,
  className 
}) {
  const [timeframe, setTimeframe] = useState('monthly'); // 'monthly' | 'allTime'

  const now = new Date();
  const fallbackMonthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Safe history array
  const safeHistory = Array.isArray(historyData) ? historyData : [];
  const scoredItems = safeHistory.filter(h => (h.score || 0) > 0);
  const derivedScore = scoredItems.length > 0
    ? Math.round(scoredItems.reduce((sum, h) => sum + h.score, 0) / scoredItems.length)
    : (safeHistory.length > 0 && safeHistory[0].score > 0 ? safeHistory[0].score : 0);

  const isMonthly = timeframe === 'monthly';

  // Helper to reliably extract exact duration in seconds from any interview history item
  const getSecondsFromItem = (item) => {
    if (typeof item.rawDurationSeconds === 'number' && item.rawDurationSeconds > 0) {
      return item.rawDurationSeconds;
    }
    if (typeof item.duration === 'number' && item.duration > 0) {
      return item.duration;
    }
    if (typeof item.duration === 'string') {
      const minMatch = item.duration.match(/(\d+)\s*m/);
      const secMatch = item.duration.match(/(\d+)\s*s/);
      let total = 0;
      if (minMatch) total += parseInt(minMatch[1], 10) * 60;
      if (secMatch) total += parseInt(secMatch[1], 10);
      if (total > 0) return total;
    }
    return 0;
  };

  // Filter items belonging to the current calendar month
  const currentMonthHistory = safeHistory.filter(h => {
    if (!h.createdAt && !h.date) return true;
    try {
      const d = new Date(h.createdAt || h.date);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    } catch {
      return true;
    }
  });

  const activeHistory = isMonthly 
    ? (currentMonthHistory.length > 0 ? currentMonthHistory : safeHistory) 
    : safeHistory;

  const derivedInterviews = activeHistory.length;
  const derivedQuestions = activeHistory.reduce((sum, h) => sum + (h.sessionsCount || 5), 0);
  const derivedPracticeSeconds = activeHistory.reduce((sum, h) => sum + getSecondsFromItem(h), 0);

  const scoreToDisplay = isMonthly
    ? (monthlyData && monthlyData.avgScore > 0 ? monthlyData.avgScore : derivedScore)
    : (allTimeData && allTimeData.avgScore > 0 ? allTimeData.avgScore : derivedScore);

  const interviewsToDisplay = isMonthly
    ? (monthlyData && monthlyData.interviewsCount > 0 ? monthlyData.interviewsCount : derivedInterviews)
    : (allTimeData && allTimeData.interviewsCount > 0 ? allTimeData.interviewsCount : derivedInterviews);

  const questionsToDisplay = isMonthly
    ? (monthlyData && monthlyData.questionsCount > 0 ? monthlyData.questionsCount : derivedQuestions)
    : (allTimeData && allTimeData.questionsCount > 0 ? allTimeData.questionsCount : derivedQuestions);

  // Exact practice seconds directly from database metrics or history sum
  const practiceSecondsToDisplay = isMonthly
    ? (typeof monthlyData?.practiceTimeSeconds === 'number' && monthlyData.practiceTimeSeconds >= 0
        ? monthlyData.practiceTimeSeconds 
        : derivedPracticeSeconds)
    : (typeof allTimeData?.practiceTimeSeconds === 'number' && allTimeData.practiceTimeSeconds >= 0
        ? allTimeData.practiceTimeSeconds 
        : derivedPracticeSeconds);

  // Human-friendly formatted practice time: e.g. "5m 20s", "15m", "1h 10m"
  const formatPracticeTime = (seconds) => {
    if (!seconds || seconds <= 0) return '0m';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs}h ${mins}m`;
    }
    if (mins > 0) {
      return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
    }
    return `${secs}s`;
  };

  const monthLabel = monthlyData?.monthLabel || fallbackMonthLabel;

  const stats = [
    {
      title: isMonthly ? "Monthly Avg Score" : "All-Time Avg Score",
      value: scoreToDisplay > 0 ? `${scoreToDisplay}%` : (derivedScore > 0 ? `${derivedScore}%` : '--'),
      icon: <Trophy size={18} />
    },
    {
      title: isMonthly ? "Monthly Interviews" : "Total Interviews",
      value: interviewsToDisplay.toString(),
      icon: <Target size={18} />
    },
    {
      title: isMonthly ? "Monthly Questions" : "Total Questions",
      value: questionsToDisplay.toString(),
      icon: <HelpCircle size={18} />
    },
    {
      title: isMonthly ? "Monthly Practice" : "Total Practice",
      value: formatPracticeTime(practiceSecondsToDisplay),
      icon: <Clock size={18} />
    },
  ];

  return (
    <div className={cn('space-y-2.5', className)}>
      {/* Header with Monthly / All-Time Scope Selector */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2">
          <Calendar size={15} className="text-primary-400" />
          <h3 className="text-xs sm:text-sm font-semibold text-surface-200">
            {isMonthly ? `${monthLabel} Performance` : 'All-Time Performance'}
          </h3>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary-500/10 text-primary-400 border border-primary-500/20 font-medium">
            {isMonthly ? 'Monthly' : 'All-Time'}
          </span>
        </div>

        {/* Scope Pill Toggle */}
        <div className="inline-flex p-0.5 rounded-lg bg-surface-900 border border-surface-800 text-xs">
          <button
            type="button"
            onClick={() => setTimeframe('monthly')}
            className={cn(
              "px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer",
              isMonthly 
                ? "bg-primary-600 text-white shadow-sm" 
                : "text-surface-400 hover:text-surface-200"
            )}
          >
            This Month
          </button>
          <button
            type="button"
            onClick={() => setTimeframe('allTime')}
            className={cn(
              "px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer",
              !isMonthly 
                ? "bg-primary-600 text-white shadow-sm" 
                : "text-surface-400 hover:text-surface-200"
            )}
          >
            All-Time
          </button>
        </div>
      </div>

      {/* 4 Clean, Resized Stat Blocks */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {stats.map((stat) => (
          <StatCard key={stat.title} title={stat.title} value={stat.value} icon={stat.icon} />
        ))}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Badge } from '../../../components/ui';
import ChartCard from '../../../components/shared/ChartCard';
import { TrendingUp, ArrowRight, LineChart, List, Calendar } from 'lucide-react';
import { cn } from '../../../lib/utils';

/**
 * Performance chart displaying score progression date-wise.
 * - Handles 0 sessions: Clean onboarding empty state.
 * - Handles 1 session: Sleek single-session milestone view (avoids awkward 1-dot graph).
 * - Handles 2+ sessions: Date-wise trend line graph with toggle to switch to a date list.
 */
export default function PerformanceChart({ className, performanceData }) {
  const [viewMode, setViewMode] = useState('chart'); // 'chart' | 'list'

  const labels = performanceData?.labels || [];
  const scores = performanceData?.scores || [];
  const sessions = performanceData?.sessions || [];
  const count = scores.length;

  // 1. Zero Sessions: Clean Empty State
  if (count === 0) {
    return (
      <Card className={cn("flex flex-col p-6 sm:p-7", className)}>
        <div className="mb-2">
          <h3 className="text-base sm:text-lg font-bold text-surface-100">Performance Over Time</h3>
          <p className="text-xs text-surface-400 font-light mt-0.5">
            Your score progression across mock interview dates
          </p>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center py-10 px-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-surface-800 border border-surface-700 flex items-center justify-center text-primary-500 mb-3 shadow-inner">
            <TrendingUp size={22} />
          </div>
          <h4 className="text-sm font-bold text-surface-200 mb-1">
            No Interview History Yet
          </h4>
          <p className="text-xs text-surface-400 font-light max-w-sm mb-5 leading-relaxed">
            Complete your first mock interview to unlock your date-by-date score progression and performance trends.
          </p>
          <Link
            to="/interview/setup"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-primary-600 hover:bg-primary-500 shadow-glow-sm transition-all hover:scale-105 active:scale-95"
          >
            Start Your First Session <ArrowRight size={13} />
          </Link>
        </div>
      </Card>
    );
  }

  // 2. Exactly 1 Session: Milestone Card (avoids awkward isolated single dot on an empty graph)
  if (count === 1) {
    const singleDate = labels[0] || 'Recent';
    const singleScore = scores[0];

    return (
      <Card className={cn("flex flex-col p-6 sm:p-7", className)}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-surface-100">Performance Over Time</h3>
            <p className="text-xs text-surface-400 font-light mt-0.5">
              Date-wise score progression across completed interviews
            </p>
          </div>
          <Badge variant="primary" size="sm">
            1 Session Completed
          </Badge>
        </div>

        <div className="p-5 rounded-2xl bg-surface-900 border border-surface-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 my-auto">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary-500/10 border border-primary-500/20 flex flex-col items-center justify-center text-primary-400 shrink-0">
              <span className="text-lg font-bold">{singleScore}%</span>
              <span className="text-[10px] uppercase font-semibold text-primary-400/80">Score</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-surface-400" />
                <span className="text-sm font-semibold text-surface-200">{singleDate}</span>
              </div>
              <p className="text-xs text-surface-400 font-light mt-1 max-w-md">
                First session recorded! Complete a 2nd session to unlock full date-by-date line charts and trend curves.
              </p>
            </div>
          </div>

          <Link
            to="/interview/setup"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-primary-600 hover:bg-primary-500 shadow-glow-sm transition-all shrink-0 self-start sm:self-auto"
          >
            Practice Next Session <ArrowRight size={14} />
          </Link>
        </div>
      </Card>
    );
  }

  // 3. 2+ Sessions: Date-Wise Line Chart with View Mode Toggle
  const chartData = {
    labels: labels,
    datasets: [
      {
        label: 'Interview Score',
        data: scores,
        borderColor: '#6366f1',
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 240);
          gradient.addColorStop(0, 'rgba(99, 102, 241, 0.28)');
          gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');
          return gradient;
        },
        tension: 0.35,
        fill: true,
        pointRadius: 5,
        pointHoverRadius: 8,
        pointBackgroundColor: '#6366f1',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointHoverBorderWidth: 3,
      },
    ],
  };

  const chartOptions = {
    plugins: {
      tooltip: {
        callbacks: {
          title: (items) => `Date: ${items[0].label}`,
          label: (context) => ` Score: ${context.parsed.y}%`,
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Interview Date',
          color: '#64748b',
          font: { size: 10, weight: '500' }
        }
      }
    }
  };

  const toggleHeader = (
    <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-900 border border-surface-800">
      <button
        type="button"
        onClick={() => setViewMode('chart')}
        className={cn(
          "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
          viewMode === 'chart' 
            ? "bg-primary-600 text-white shadow-sm" 
            : "text-surface-400 hover:text-surface-200"
        )}
      >
        <LineChart size={13} />
        <span className="hidden sm:inline">Graph</span>
      </button>
      <button
        type="button"
        onClick={() => setViewMode('list')}
        className={cn(
          "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
          viewMode === 'list' 
            ? "bg-primary-600 text-white shadow-sm" 
            : "text-surface-400 hover:text-surface-200"
        )}
      >
        <List size={13} />
        <span className="hidden sm:inline">Date List</span>
      </button>
    </div>
  );

  if (viewMode === 'list') {
    return (
      <Card className={cn("flex flex-col p-6", className)}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-surface-100">Performance Over Time</h3>
            <p className="text-xs text-surface-400 font-light mt-0.5">
              Chronological score progression by interview date
            </p>
          </div>
          {toggleHeader}
        </div>

        <div className="space-y-2.5 my-auto max-h-[260px] overflow-y-auto pr-1">
          {labels.map((dateLabel, idx) => {
            const score = scores[idx];
            const prevScore = idx > 0 ? scores[idx - 1] : null;
            const delta = prevScore !== null ? score - prevScore : null;

            return (
              <div 
                key={`${dateLabel}-${idx}`}
                className="flex items-center justify-between p-3 rounded-xl bg-surface-900/80 border border-surface-800"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-surface-800 text-primary-400">
                    <Calendar size={14} />
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-semibold text-surface-200">
                      {dateLabel}
                    </span>
                    {sessions[idx]?.role && (
                      <p className="text-[11px] text-surface-400 font-light truncate max-w-[200px] sm:max-w-xs">
                        {sessions[idx].role}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {delta !== null && (
                    <span className={cn(
                      "text-[11px] font-mono font-medium",
                      delta > 0 ? "text-emerald-400" : delta < 0 ? "text-danger-400" : "text-surface-400"
                    )}>
                      {delta > 0 ? `+${delta}%` : delta < 0 ? `${delta}%` : '0%'}
                    </span>
                  )}
                  <Badge variant={score >= 80 ? 'success' : score >= 65 ? 'warning' : 'danger'}>
                    {score}%
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    );
  }

  return (
    <ChartCard
      title="Performance Over Time"
      subtitle="Date-wise score progression across completed interview sessions"
      type="line"
      data={chartData}
      options={chartOptions}
      headerAction={toggleHeader}
      className={className}
    />
  );
}

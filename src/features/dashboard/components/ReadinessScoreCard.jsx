import { Card, ProgressBar } from '../../../components/ui';
import { cn } from '../../../lib/utils';
import { Target, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Readiness score card displaying monthly interview preparedness.
 * Gracefully handles new users with 0 completed sessions.
 */
export default function ReadinessScoreCard({ className, skillsData = [], monthLabel }) {
  const hasData = skillsData && skillsData.length > 0;
  const readinessScore = hasData 
    ? Math.round(skillsData.reduce((a, b) => a + b, 0) / skillsData.length)
    : 0;

  return (
    <Card variant="glass" className={cn('relative overflow-hidden', className)}>
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <Target size={120} />
      </div>
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-sm font-semibold text-surface-200">Interview Readiness</h3>
            {monthLabel && (
              <span className="text-[11px] text-surface-400 font-light block">
                {monthLabel}
              </span>
            )}
          </div>
          {hasData && (
            <span className={cn(
              "px-2 py-0.5 rounded-full text-[11px] font-semibold border",
              readinessScore >= 80 
                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                : readinessScore >= 60
                ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                : "bg-danger-500/10 text-danger-500 border-danger-500/20"
            )}>
              {readinessScore >= 80 ? 'Ready' : readinessScore >= 60 ? 'Progressing' : 'Needs Practice'}
            </span>
          )}
        </div>
        
        <div className="flex items-end gap-2 mb-4">
          <span className="text-4xl font-extrabold text-surface-100">
            {hasData ? readinessScore : '--'}
          </span>
          <span className="text-xs text-surface-400 pb-1 font-mono">/ 100</span>
        </div>
        
        <ProgressBar 
          value={hasData ? readinessScore : 0} 
          max={100} 
          color={readinessScore >= 80 ? 'success' : readinessScore >= 60 ? 'warning' : 'danger'} 
          className="mb-4"
        />
        
        <p className="text-xs text-surface-400 leading-relaxed font-light">
          {hasData 
            ? (readinessScore >= 80 
                ? "You're in great shape! Ready to tackle technical interviews." 
                : "You're making progress. Complete more sessions this month to elevate your score.")
            : "Complete a mock interview this month to calculate your personalized readiness index."}
        </p>

        {!hasData && (
          <Link
            to="/interview/setup"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-500 hover:text-primary-400 transition-colors mt-3"
          >
            <Sparkles size={13} />
            <span>Start Practice to Calculate</span>
          </Link>
        )}
      </div>
    </Card>
  );
}

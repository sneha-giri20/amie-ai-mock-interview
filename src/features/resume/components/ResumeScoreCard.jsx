import { Card, ProgressBar } from '../../../components/ui';
import { cn } from '../../../lib/utils';
import { Award, Code2 } from 'lucide-react';

/**
 * Resume score display card.
 * Rendered when resume is analyzed.
 */
export default function ResumeScoreCard({ className, score = 0, skills = [] }) {
  const isHigh = score >= 80;
  const isMed = score >= 60 && score < 80;

  return (
    <Card variant="glass" className={cn('p-6 sm:p-7 space-y-6', className)}>
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Award size={18} className="text-primary-400" />
            <h3 className="text-sm font-semibold text-surface-200">ATS Resume Score</h3>
          </div>
          <span className={cn(
            "px-2.5 py-0.5 rounded-full text-[11px] font-semibold border",
            isHigh 
              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
              : isMed 
              ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
              : "bg-rose-500/10 text-rose-500 border-rose-500/20"
          )}>
            {isHigh ? "Ready to Apply" : isMed ? "Competitive" : "Needs Optimization"}
          </span>
        </div>

        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-4xl sm:text-5xl font-extrabold text-surface-100 tracking-tight">
            {score}
          </span>
          <span className="text-sm text-surface-400 font-mono font-medium">/ 100</span>
        </div>

        <ProgressBar 
          value={score} 
          max={100} 
          color={isHigh ? 'success' : isMed ? 'warning' : 'danger'} 
          className="h-2 mb-3"
          showLabel={false} 
        />

        <p className="text-xs text-surface-400 font-light leading-relaxed">
          {isHigh
            ? "Your resume has high ATS parseability, clear impact metrics, and strong relevant skills."
            : isMed
            ? "Good foundational structure. Addressing high-priority suggestions will elevate your callback rate."
            : "Significant formatting or content gaps detected. Review the suggestions on the left to optimize."}
        </p>
      </div>

      {skills && skills.length > 0 && (
        <div className="pt-5 border-t border-surface-800 space-y-3">
          <div className="flex items-center gap-2">
            <Code2 size={16} className="text-primary-400" />
            <h4 className="text-xs font-semibold text-surface-200 uppercase tracking-wider">
              Detected Technical Skills ({skills.length})
            </h4>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((skill, index) => (
              <span 
                key={index} 
                className="px-2.5 py-1 text-xs font-medium bg-primary-500/10 text-primary-400 rounded-lg border border-primary-500/20"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

import { Card, Badge } from '../../../components/ui';
import { CheckCircle2, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { cn } from '../../../lib/utils';

/**
 * List of AI feedback items for the resume.
 * Rendered only when resume is successfully scanned.
 */
export default function ResumeFeedbackList({ className, feedbacks = [] }) {
  const getIcon = (status) => {
    switch(status) {
      case 'success': 
        return <CheckCircle2 size={18} className="text-emerald-500" />;
      case 'warning': 
        return <AlertTriangle size={18} className="text-amber-500" />;
      case 'danger': 
        return <AlertCircle size={18} className="text-rose-500" />;
      default: 
        return <Info size={18} className="text-primary-500" />;
    }
  };

  const getBadgeVariant = (status) => {
    switch(status) {
      case 'success': return 'success';
      case 'warning': return 'warning';
      case 'danger': return 'danger';
      default: return 'neutral';
    }
  };

  const getPriorityLabel = (status) => {
    switch(status) {
      case 'danger': return 'High Priority';
      case 'warning': return 'Recommended';
      case 'success': return 'Strength';
      default: return 'Suggestion';
    }
  };

  return (
    <Card className={cn('p-6 sm:p-7', className)}>
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-surface-800">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-surface-100">
            AI Diagnostic Feedback
          </h3>
          <p className="text-xs text-surface-400 font-light mt-0.5">
            Key strengths and actionable suggestions for your resume
          </p>
        </div>
        <Badge variant="primary" className="text-xs px-2.5 py-0.5">
          {feedbacks.length} Items Found
        </Badge>
      </div>

      {feedbacks.length === 0 ? (
        <div className="text-center py-8 text-surface-400 text-xs font-light">
          No feedback suggestions found. Your resume matches all baseline criteria!
        </div>
      ) : (
        <div className="space-y-3.5">
          {feedbacks.map((item, index) => (
            <div 
              key={index} 
              className="flex items-start gap-3.5 p-4 rounded-xl bg-surface-800/40 border border-surface-700/50 hover:border-surface-600 transition-colors"
            >
              <div className="mt-0.5 shrink-0 p-2 rounded-lg bg-surface-800 border border-surface-700/60 shadow-xs">
                {getIcon(item.status)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="text-sm font-semibold text-surface-200">
                    {item.category}
                  </span>
                  <Badge 
                    variant={getBadgeVariant(item.status)} 
                    size="sm" 
                    className="text-[10px] font-medium"
                  >
                    {getPriorityLabel(item.status)}
                  </Badge>
                </div>
                <p className="text-xs sm:text-sm text-surface-400 font-light leading-relaxed">
                  {item.comment}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

import { useNavigate } from 'react-router-dom';
import { Card, Badge } from '../../../components/ui';
import EmptyState from '../../../components/shared/EmptyState';
import { Clock, ChevronRight } from 'lucide-react';

/**
 * Recent interviews list on dashboard.
 * Navigates directly to interview setup when empty, or interview replay on click.
 */
export default function RecentInterviews({ className, historyData = [] }) {
  const navigate = useNavigate();
  const interviews = historyData.slice(0, 3);

  if (interviews.length === 0) {
    return (
      <Card className={className}>
        <h3 className="text-base sm:text-lg font-bold text-surface-100 mb-2">
          Recent Interviews
        </h3>
        <EmptyState
          title="No interviews yet"
          description="Complete your first mock interview session to review feedback and history here."
          actionLabel="Start Interview"
          onAction={() => navigate('/interview/setup')}
        />
      </Card>
    );
  }

  return (
    <Card className={className}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base sm:text-lg font-bold text-surface-100">
          Recent Interviews
        </h3>
        <button 
          onClick={() => navigate('/interviews/history')}
          className="text-xs font-medium text-primary-400 hover:text-primary-300 transition-colors flex items-center gap-1"
        >
          View All <ChevronRight size={14} />
        </button>
      </div>

      <div className="space-y-3">
        {interviews.map((interview, i) => (
          <div
            key={interview.id || i}
            onClick={() => interview.id && navigate(`/interviews/${interview.id}/replay`)}
            className="flex items-center justify-between p-3.5 rounded-xl bg-surface-800/40 hover:bg-surface-800/80 border border-surface-700/40 hover:border-surface-600 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary-500/10 text-primary-400 border border-primary-500/20">
                <Clock size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold text-surface-100">
                  {interview.role}
                </p>
                <p className="text-xs text-surface-400 font-light">{interview.date}</p>
              </div>
            </div>
            <Badge variant={interview.score >= 80 ? 'success' : interview.score >= 60 ? 'warning' : 'danger'}>
              {interview.score}%
            </Badge>
          </div>
        ))}
      </div>
    </Card>
  );
}

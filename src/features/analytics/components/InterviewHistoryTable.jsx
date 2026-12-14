import { Card, Table, Badge, Button } from '../../../components/ui';
import { ChevronRight, FileText, Eye, VideoOff } from 'lucide-react';
import { cn } from '../../../lib/utils';

/**
 * Historical table of mock interviews for Analytics page with Eye Contact metric.
 */
export default function InterviewHistoryTable({ className, history = [], historyData = [] }) {
  const items = Array.isArray(history) && history.length > 0 ? history : (Array.isArray(historyData) ? historyData : []);

  const columns = [
    { 
      title: 'Date', 
      key: 'date',
      render: (val, row) => (
        <span className="text-surface-200 font-medium text-xs sm:text-sm">
          {val || row.date || 'Recent'}
        </span>
      )
    },
    { 
      title: 'Target Role', 
      key: 'role',
      render: (val, row) => (
        <span className="text-surface-100 font-semibold text-xs sm:text-sm">
          {val || row.role || 'Software Engineer'}
        </span>
      )
    },
    { 
      title: 'Category', 
      key: 'type',
      render: (val, row) => {
        const typeStr = val || row.type || 'Technical';
        return (
          <Badge variant={typeStr === 'Technical' ? 'primary' : typeStr === 'System Design' ? 'accent' : 'neutral'} size="sm">
            {typeStr}
          </Badge>
        );
      }
    },
    { 
      title: 'Eye Contact', 
      key: 'behavior',
      render: (val, row) => {
        const behavior = val || row.behavior;
        if (!behavior) {
          return (
            <span className="text-surface-500 text-xs flex items-center gap-1 font-light">
              <VideoOff size={13} className="text-surface-600" />
              <span>Audio/Text</span>
            </span>
          );
        }
        return (
          <div className="flex items-center gap-1.5 text-xs text-primary-300 font-medium" title="Eye Contact Focus">
            <Eye size={13} className="text-primary-400" />
            <span>{behavior.eyeContact}%</span>
          </div>
        );
      }
    },
    { 
      title: 'Duration', 
      key: 'duration',
      render: (val, row) => (
        <span className="text-surface-400 text-xs sm:text-sm">
          {val || row.duration || '10m'}
        </span>
      )
    },
    { 
      title: 'Score', 
      key: 'score',
      render: (val, row) => {
        const score = Number(val ?? row.score ?? 0);
        return (
          <Badge variant={score >= 80 ? 'success' : score >= 60 ? 'warning' : 'danger'} size="sm">
            {score}%
          </Badge>
        );
      }
    },
    {
      title: '',
      key: 'action',
      render: (_val, row) => {
        const reportUrl = row.id || row._id ? `/interviews/${row.id || row._id}/replay` : '/interviews/history';
        return (
          <Button 
            variant="ghost" 
            size="sm" 
            to={reportUrl}
            className="text-surface-400 hover:text-primary-400 text-xs"
          >
            View Report <ChevronRight size={14} />
          </Button>
        );
      }
    }
  ];

  return (
    <Card className={cn('p-0 overflow-hidden border border-surface-800 bg-surface-900/60 shadow-lg', className)}>
      <div className="p-5 sm:p-6 border-b border-surface-800/80 flex items-center justify-between">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-surface-100 flex items-center gap-2">
            <FileText size={20} className="text-primary-400" />
            Interview History
          </h3>
          <p className="text-xs sm:text-sm text-surface-400 mt-1">Review your past sessions, scores, and eye contact focus.</p>
        </div>
        <Button variant="ghost" size="sm" to="/interviews/history" className="text-xs text-primary-400">
          Full History <ChevronRight size={14} />
        </Button>
      </div>
      
      {items.length === 0 ? (
        <div className="p-8 sm:p-12 text-center text-surface-400 text-xs sm:text-sm font-light">
          No mock interviews completed yet. Complete a session to track your history here!
        </div>
      ) : (
        <Table columns={columns} data={items} />
      )}
      
      <div className="p-4 border-t border-surface-800/60 flex justify-center bg-surface-950/20">
        <Button variant="ghost" size="sm" to="/interviews/history" className="text-xs text-surface-400 hover:text-surface-200">
          View All History & Recordings
        </Button>
      </div>
    </Card>
  );
}

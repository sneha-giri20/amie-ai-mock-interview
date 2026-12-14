import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/shared/PageHeader';
import { Card, Badge, Input, Select } from '../../../components/ui';
import EmptyState from '../../../components/shared/EmptyState';
import { useAuth } from '../../../hooks/useAuth';
import { getActiveToken } from '../../../context/AuthContext';
import { Calendar, Clock, Trophy, ChevronRight, Search, ArrowUpDown, Eye, VideoOff } from 'lucide-react';
import { format } from 'date-fns';

const SORT_OPTIONS = [
  { value: 'date-desc', label: 'Date: Newest First (↓)' },
  { value: 'date-asc', label: 'Date: Oldest First (↑)' },
  { value: 'score-desc', label: 'Score: Highest First (↓)' },
  { value: 'score-asc', label: 'Score: Lowest First (↑)' },
];

export default function InterviewHistoryPage() {
  const { openAuthModal, logout } = useAuth();
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = getActiveToken();
        if (!token) {
          openAuthModal({
            title: "You Are Not Logged In",
            message: "Please log in or sign up to view your past interview sessions and score breakdowns.",
            redirectTo: '/interviews/history'
          });
          setIsLoading(false);
          return;
        }

        const res = await fetch('/api/replay/history', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.status === 401) {
          logout();
          openAuthModal({
            title: "Session Expired",
            message: "Please log in or sign up to view your interview history.",
            redirectTo: '/interviews/history'
          });
          setIsLoading(false);
          return;
        }

        if (res.ok) {
          const data = await res.json();
          setInterviews(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Failed to fetch history:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, [openAuthModal, logout]);

  const filteredInterviews = interviews
    .filter(i => {
      if (!search.trim()) return true;
      const query = search.toLowerCase();
      const role = (i.jobRole || i.role || '').toLowerCase();
      const stack = Array.isArray(i.techStack) ? i.techStack : (i.techStack ? [i.techStack] : []);
      const stackMatch = stack.some(t => String(t).toLowerCase().includes(query));
      return role.includes(query) || stackMatch;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt || a.date || 0).getTime();
      const dateB = new Date(b.createdAt || b.date || 0).getTime();
      const scoreA = Number(a.overallScore ?? a.score ?? 0);
      const scoreB = Number(b.overallScore ?? b.score ?? 0);

      switch (sortBy) {
        case 'date-desc':
        case 'newest':
          return dateB - dateA;
        case 'date-asc':
        case 'oldest':
          return dateA - dateB;
        case 'score-desc':
        case 'highestScore':
          return scoreB - scoreA;
        case 'score-asc':
        case 'lowestScore':
          return scoreA - scoreB;
        default:
          return dateB - dateA;
      }
    });

  const formatDateSafely = (dateVal) => {
    try {
      if (!dateVal) return 'Recent';
      return format(new Date(dateVal), 'MMM d, yyyy');
    } catch {
      return 'Recent';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
      <PageHeader 
        title="Interview History" 
        subtitle="Review past mock interviews, scores, and camera behavior analytics."
      />

      {/* Filter and Sort Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400" size={17} />
          <Input 
            placeholder="Search by role or tech stack..." 
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-surface-400 shrink-0 font-medium">
            <ArrowUpDown size={14} className="text-primary-400" />
            <span>Sort by:</span>
          </div>
          <Select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            options={SORT_OPTIONS}
            className="w-full sm:w-60"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
        </div>
      ) : filteredInterviews.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredInterviews.map((interview) => {
            const interviewId = interview._id || interview.id;
            const score = Number(interview.overallScore ?? interview.score ?? 0);
            const techList = Array.isArray(interview.techStack) ? interview.techStack : (interview.techStack ? [interview.techStack] : []);

            return (
              <Card 
                key={interviewId} 
                variant="glass" 
                className="flex flex-col hover:border-primary-500/50 transition-colors group cursor-pointer p-6" 
                onClick={() => interviewId && navigate(`/interviews/${interviewId}/replay`)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-lg text-surface-100 group-hover:text-primary-400 transition-colors">
                      {interview.jobRole || interview.role || 'Software Engineer'}
                    </h3>
                    <p className="text-xs text-surface-400 mt-1 flex items-center gap-1.5">
                      <Calendar size={13} />
                      {formatDateSafely(interview.createdAt || interview.date)}
                    </p>
                  </div>
                  <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-bold text-base border ${
                    score >= 80 
                      ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10' 
                      : score >= 60 
                      ? 'border-amber-500/30 text-amber-400 bg-amber-500/10' 
                      : 'border-danger-500/30 text-danger-400 bg-danger-500/10'
                  }`}>
                    <span>{score}%</span>
                  </div>
                </div>

                {/* Tech Stack Badges */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {techList.slice(0, 3).map((tech, idx) => (
                    <Badge key={idx} variant="outline" size="sm">{tech}</Badge>
                  ))}
                  {techList.length > 3 && (
                    <Badge variant="outline" size="sm">+{techList.length - 3}</Badge>
                  )}
                </div>

                {/* Behavioral Vision Metrics (Eye Contact) */}
                <div className="mb-4 p-2.5 rounded-xl bg-surface-950/60 border border-surface-800/80 flex items-center justify-between text-xs">
                  {interview.behavior ? (
                    <div className="flex items-center gap-1.5" title="Camera Eye Contact">
                      <Eye size={14} className="text-primary-400 shrink-0" />
                      <span className="text-surface-200 font-medium">
                        {interview.behavior.eyeContact}% <span className="text-surface-400 font-light text-[11px]">Eye Contact Focus</span>
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-surface-500 text-[11px] font-light">
                      <VideoOff size={13} className="text-surface-500 shrink-0" />
                      <span>Audio / Text Assessment</span>
                    </div>
                  )}
                </div>

                <div className="mt-auto pt-4 border-t border-surface-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-surface-400 font-light">
                    <span className="flex items-center gap-1">
                      <Trophy size={13} className="text-primary-400" />
                      {interview.totalQuestions || interview.sessionsCount || 5} Qs
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={13} />
                      {interview.duration 
                        ? (typeof interview.duration === 'string' 
                            ? interview.duration 
                            : `${Math.floor(interview.duration / 60)}m ${interview.duration % 60}s`)
                        : '10m'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-primary-400 text-xs font-semibold group-hover:text-primary-300">
                    Replay <ChevronRight size={14} />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState 
          icon={<Calendar />}
          title="No Interviews Found"
          description={search ? "No completed interviews matched your search criteria." : "You haven't completed any mock interviews yet."}
          actionLabel="Start an Interview"
          onAction={() => navigate('/interview/setup')}
        />
      )}
    </div>
  );
}

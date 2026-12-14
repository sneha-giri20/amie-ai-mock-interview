import { useState, useEffect } from 'react';
import WelcomeBanner from '../components/WelcomeBanner';
import PerformanceSnapshot from '../components/PerformanceSnapshot';
import RecentInterviews from '../components/RecentInterviews';
import ReadinessScoreCard from '../components/ReadinessScoreCard';
import PerformanceChart from '../../analytics/components/PerformanceChart';
import { Card } from '../../../components/ui';
import { useAuth } from '../../../hooks/useAuth';
import { getActiveToken } from '../../../context/AuthContext';
import { Loader2, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Dashboard page — clean overview after login without redundant tiles or fake data.
 */
export default function DashboardPage() {
  const { openAuthModal, logout } = useAuth();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = getActiveToken();
        if (!token) {
          openAuthModal({
            title: "You Are Not Logged In",
            message: "Please log in or sign up to view your personalized dashboard, track scores, and practice mock interviews.",
            redirectTo: '/dashboard'
          });
          setIsLoading(false);
          return;
        }

        const headers = { 'Authorization': `Bearer ${token}` };
        
        const analyticsRes = await fetch('/api/analytics', { headers });

        if (analyticsRes.status === 401) {
          logout();
          openAuthModal({
            title: "Session Expired",
            message: "Your session has expired or the user account was not found. Please log in or sign up to continue.",
            redirectTo: '/dashboard'
          });
          setIsLoading(false);
          return;
        }

        if (analyticsRes.ok) {
          setAnalyticsData(await analyticsRes.json());
        }
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [openAuthModal, logout]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 size={36} className="animate-spin text-primary-500" />
        <h2 className="text-base font-semibold text-surface-300">Loading Dashboard...</h2>
      </div>
    );
  }

  const history = analyticsData?.history || [];
  const skills = analyticsData?.skills || [];
  const totalSessions = analyticsData?.totalSessions || 0;

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      {/* Top Banner */}
      <WelcomeBanner />

      {/* High-level metrics */}
      <PerformanceSnapshot 
        historyData={history} 
        totalSessions={totalSessions} 
        monthlyData={analyticsData?.monthly}
        allTimeData={analyticsData?.allTime}
      />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols: Performance Trend & Recent Activity) */}
        <div className="lg:col-span-2 space-y-6">
          <PerformanceChart performanceData={analyticsData?.performance} />
          <RecentInterviews historyData={history} />
        </div>

        {/* Right Column (1 Col: Readiness & Interview Checklist) */}
        <div className="space-y-6">
          <ReadinessScoreCard 
            skillsData={skills} 
            monthLabel={analyticsData?.monthly?.monthLabel} 
          />
          
          {/* Quick Preparation Checklist */}
          <Card variant="glass" className="p-6 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={18} className="text-primary-400" />
              <h3 className="text-sm font-semibold text-surface-200">Interview Tips & Checklist</h3>
            </div>
            
            <div className="space-y-3 text-xs text-surface-400 font-light leading-relaxed">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />
                <span>Maintain direct eye contact with your camera lens to simulate conversational presence.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />
                <span>Structure answers using the <strong>STAR method</strong> (Situation, Task, Action, Result).</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={15} className="text-emerald-500 shrink-0 mt-0.5" />
                <span>Speak at a steady cadence (120–140 WPM) and pause briefly instead of using filler words.</span>
              </div>
            </div>

            <Link
              to="/interview/setup"
              className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-surface-800/60 hover:bg-surface-800 border border-surface-700/60 text-xs font-semibold text-surface-200 hover:text-white transition-all group mt-2"
            >
              <span>Start Practice Session</span>
              <ArrowRight size={14} className="text-primary-400 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}

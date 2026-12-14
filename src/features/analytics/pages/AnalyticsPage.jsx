import { useState, useEffect } from 'react';
import PageHeader from '../../../components/shared/PageHeader';
import { Button } from '../../../components/ui';
import PerformanceChart from '../components/PerformanceChart';
import InterviewHistoryTable from '../components/InterviewHistoryTable';
import { useAuth } from '../../../hooks/useAuth';
import { getActiveToken } from '../../../context/AuthContext';
import { Download, Loader2 } from 'lucide-react';

/**
 * Analytics page — performance trends over time and interview history.
 */
export default function AnalyticsPage() {
  const { openAuthModal, logout } = useAuth();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = getActiveToken();
        if (!token) {
          openAuthModal({
            title: "You Are Not Logged In",
            message: "Please log in or sign up to view your analytics and performance trends.",
            redirectTo: '/analytics'
          });
          setIsLoading(false);
          return;
        }

        const response = await fetch('/api/analytics', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.status === 401) {
          logout();
          openAuthModal({
            title: "Session Expired",
            message: "Please log in or sign up to view your analytics.",
            redirectTo: '/analytics'
          });
          setIsLoading(false);
          return;
        }

        if (response.ok) {
          const json = await response.json();
          setData(json);
        }
      } catch (error) {
        console.error('Failed to load analytics', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, [openAuthModal, logout]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <Loader2 size={40} className="animate-spin text-primary-500" />
        <h2 className="text-xl font-semibold text-surface-200">Loading Analytics...</h2>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12 max-w-7xl mx-auto">
      <PageHeader
        title="Analytics & Progress"
        subtitle="Track your performance metrics and interview history over time"
        actions={
          <Button variant="secondary" size="sm" icon={<Download size={16} />}>
            Export Report
          </Button>
        }
      />

      {/* 1. Performance Over Time Section (Full Width) */}
      <div className="w-full">
        <PerformanceChart performanceData={data?.performance} />
      </div>

      {/* 2. Clear Visual Separation & Spacing */}
      <div className="pt-2">
        <InterviewHistoryTable history={data?.history || []} />
      </div>
    </div>
  );
}

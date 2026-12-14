import { useState, useEffect } from 'react';
import PageHeader from '../../../components/shared/PageHeader';
import ResumeUploader from '../components/ResumeUploader';
import ResumeScoreCard from '../components/ResumeScoreCard';
import ResumeFeedbackList from '../components/ResumeFeedbackList';
import { Card, Button } from '../../../components/ui';
import { useAuth } from '../../../hooks/useAuth';
import { getActiveToken } from '../../../context/AuthContext';
import { ShieldCheck, Sparkles, RefreshCw, Cpu } from 'lucide-react';

/**
 * Resume Analysis page.
 * The feedback area and scorecard are visible ONLY after a resume is successfully scanned.
 */
export default function ResumeAnalysisPage() {
  const { openAuthModal, logout } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzed, setIsAnalyzed] = useState(false);
  const [fileName, setFileName] = useState('');
  const [score, setScore] = useState(0);
  const [skills, setSkills] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);

  // Check if the user already has a saved analyzed resume
  useEffect(() => {
    const fetchLatestResume = async () => {
      try {
        const token = getActiveToken();
        if (!token) return;

        const res = await fetch('/api/resume/latest', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.status === 401) {
          logout();
          return;
        }

        if (res.ok) {
          const data = await res.json();
          if (data && data.score !== undefined) {
            setScore(data.score);
            setSkills(data.skills || []);
            setFeedbacks(data.feedback || []);
            setFileName(data.originalFileName || 'Uploaded Resume.pdf');
            setIsAnalyzed(true);
          }
        }
      } catch (err) {
        console.error('Error fetching latest resume:', err);
      }
    };

    fetchLatestResume();
  }, [logout]);

  const handleUpload = async (file) => {
    if (!file) return;

    const token = getActiveToken();
    if (!token) {
      openAuthModal({
        title: "Sign In to Analyze Resume",
        message: "Please log in or sign up to scan your resume, extract ATS metrics, and receive personalized feedback.",
        redirectTo: '/resume-analysis'
      });
      return;
    }

    setIsUploading(true);
    setFileName(file.name);
    
    try {
      const formData = new FormData();
      formData.append('resume', file);
      
      const response = await fetch('/api/resume/analyze', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData,
      });

      if (!response.ok) {
        if (response.status === 401) {
          logout();
          openAuthModal({
            title: "Session Expired",
            message: "Your session has expired or the user account was not found. Please log in or sign up to continue.",
            redirectTo: '/resume-analysis'
          });
          return;
        }
        let errorMsg = 'Failed to analyze resume';
        try {
          const errData = await response.json();
          if (errData.message) errorMsg = errData.message;
        } catch {
          // ignore json parse fallback
        }
        throw new Error(errorMsg);
      }

      const data = await response.json();
      
      setScore(data.score || 0);
      setSkills(data.skills || []);
      setFeedbacks(data.feedback || []);
      setFileName(data.originalFileName || file.name);
      setIsAnalyzed(true);
    } catch (error) {
      console.error('Upload Error:', error);
      alert(error.message || 'Failed to analyze resume. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = async () => {
    try {
      const token = getActiveToken();
      if (token) {
        await fetch('/api/resume/latest', {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
    } catch (e) {
      console.warn('Failed to clear analyzed resume on backend:', e);
    }
    setIsAnalyzed(false);
    setFileName('');
    setFeedbacks([]);
    setSkills([]);
    setScore(0);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <PageHeader
        title="Resume Analysis"
        subtitle="Upload your resume to receive instant, AI-powered diagnostic feedback and ATS scoring"
        actions={
          isAnalyzed && (
            <div className="flex gap-2.5">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleReset}
                icon={<RefreshCw size={14} />}
              >
                Analyze Another
              </Button>
            </div>
          )
        }
      />

      {/* STATE 1: NOT ANALYZED YET -> Feedback area is hidden, show focused uploader & guide */}
      {!isAnalyzed ? (
        <div className="max-w-3xl mx-auto space-y-6">
          <ResumeUploader 
            isUploading={isUploading} 
            isAnalyzed={false}
            onUpload={handleUpload}
          />

          {/* Guide cards explaining what will be analyzed */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <Card variant="glass" className="p-4 sm:p-5">
              <div className="p-2.5 rounded-xl bg-primary-500/10 text-primary-400 w-fit mb-3 border border-primary-500/20">
                <ShieldCheck size={20} />
              </div>
              <h4 className="text-sm font-bold text-surface-200 mb-1">ATS Parseability</h4>
              <p className="text-xs text-surface-400 font-light leading-relaxed">
                Checks structure, section headers, and formatting against modern recruitment filters.
              </p>
            </Card>

            <Card variant="glass" className="p-4 sm:p-5">
              <div className="p-2.5 rounded-xl bg-primary-500/10 text-primary-400 w-fit mb-3 border border-primary-500/20">
                <Cpu size={20} />
              </div>
              <h4 className="text-sm font-bold text-surface-200 mb-1">Tech Stack Match</h4>
              <p className="text-xs text-surface-400 font-light leading-relaxed">
                Extracts key frameworks, libraries, and languages from your project descriptions.
              </p>
            </Card>

            <Card variant="glass" className="p-4 sm:p-5">
              <div className="p-2.5 rounded-xl bg-primary-500/10 text-primary-400 w-fit mb-3 border border-primary-500/20">
                <Sparkles size={20} />
              </div>
              <h4 className="text-sm font-bold text-surface-200 mb-1">Impact & Metrics</h4>
              <p className="text-xs text-surface-400 font-light leading-relaxed">
                Surfaces weak bullet points and suggests quantifiable, outcome-oriented phrasing.
              </p>
            </Card>
          </div>
        </div>
      ) : (
        /* STATE 2: SUCCESSFULLY SCANNED -> Feedback area and score card are now visible */
        <div className="space-y-6">
          <ResumeUploader 
            isUploading={isUploading} 
            isAnalyzed={true}
            fileName={fileName}
            onReset={handleReset}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ResumeFeedbackList feedbacks={feedbacks} />
            </div>
            <div>
              <ResumeScoreCard score={score} skills={skills} className="sticky top-24" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

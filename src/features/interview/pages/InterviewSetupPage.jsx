import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import PageHeader from '../../../components/shared/PageHeader';
import { Card, Button, Select, Input, Textarea } from '../../../components/ui';
import RoleSelector from '../components/RoleSelector';
import DifficultyPicker from '../components/DifficultyPicker';
import { useAuth } from '../../../hooks/useAuth';
import { useSidebar } from '../../../hooks/useSidebar';
import { getActiveToken } from '../../../context/AuthContext';
import { cn } from '../../../lib/utils';
import { extractTextFromDocument } from '../../../lib/pdfTextExtractor';
import { 
  ArrowRight, 
  Settings2, 
  Sparkles, 
  PenTool, 
  FileText, 
  Upload, 
  CheckCircle2, 
  X,
  AlertCircle,
  FileCheck
} from 'lucide-react';

/**
 * Interview Setup page — configure role, difficulty, custom role, or paste/upload JD.
 */
export default function InterviewSetupPage() {
  const { user, openAuthModal, logout } = useAuth();
  const { isCollapsed } = useSidebar();
  const navigate = useNavigate();
  const location = useLocation();

  // Mode: 'preset' | 'custom' | 'jd'
  const [roleMode, setRoleMode] = useState('preset');
  
  // Role & JD States
  const [selectedRole, setSelectedRole] = useState(location.state?.role || 'Frontend Developer');
  const [customRole, setCustomRole] = useState('');
  const [customTechStack, setCustomTechStack] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jdFileName, setJdFileName] = useState('');
  const [jdCharCount, setJdCharCount] = useState(0);
  const [jdUploadError, setJdUploadError] = useState('');
  const [isParsingJd, setIsParsingJd] = useState(false);
  const fileInputRef = useRef(null);

  // Resume States (for grounded, personalized questions & intro)
  const [resumeText, setResumeText] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [resumeCharCount, setResumeCharCount] = useState(0);
  const [savedResume, setSavedResume] = useState(null);
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [resumeUploadError, setResumeUploadError] = useState('');
  const resumeFileInputRef = useRef(null);
  const [showStickyStart, setShowStickyStart] = useState(false);

  // Show floating start button when scrolling down past top section
  useEffect(() => {
    const handleScroll = () => {
      if (typeof window !== 'undefined') {
        setShowStickyStart(window.scrollY > 80);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Automatically default to the candidate's Profile Interview Resume if saved
  useEffect(() => {
    if (user?.resumeFileName && user?.resumeText) {
      setSavedResume({
        fileName: user.resumeFileName,
        text: user.resumeText,
        isProfileResume: true,
      });
      setResumeFileName(user.resumeFileName);
      setResumeText(user.resumeText);
      setResumeCharCount(user.resumeText.length);
    }
  }, [user]);

  const handleResumeFileUpload = async (file) => {
    if (!file) return;
    setIsParsingResume(true);
    setResumeUploadError('');

    try {
      const { text } = await extractTextFromDocument(file);
      if (text && text.trim().length > 0) {
        const cleaned = text.trim();
        setResumeText(cleaned);
        setResumeFileName(file.name);
        setResumeCharCount(cleaned.length);
        setResumeUploadError('');
      } else {
        setResumeUploadError('Could not extract selectable text from this resume. Please ensure it is a text-based PDF or text document.');
      }
    } catch (err) {
      console.error('Resume upload error:', err);
      setResumeUploadError('Could not process this resume file.');
    } finally {
      setIsParsingResume(false);
      if (resumeFileInputRef.current) {
        resumeFileInputRef.current.value = '';
      }
    }
  };

  // Settings
  const [difficulty, setDifficulty] = useState('medium');
  const [questionCount, setQuestionCount] = useState('5');
  const [isLoading, setIsLoading] = useState(false);

  // Determine effective job role
  const getEffectiveRole = () => {
    if (roleMode === 'preset') return selectedRole;
    if (roleMode === 'custom') return customRole.trim();
    if (roleMode === 'jd') {
      return customRole.trim() || 'Software Engineer (Job Description Match)';
    }
    return '';
  };

  // Determine effective tech stack
  const getEffectiveTechStack = () => {
    if (roleMode === 'preset') {
      const techStackMap = {
        'Frontend Developer': ['React', 'JavaScript', 'CSS', 'HTML'],
        'Backend Developer': ['Node.js', 'Express', 'MongoDB', 'SQL'],
        'Full Stack Developer': ['React', 'Node.js', 'MongoDB', 'TypeScript'],
        'Data Scientist': ['Python', 'Pandas', 'SQL', 'Machine Learning'],
        'DevOps Engineer': ['Docker', 'Kubernetes', 'AWS', 'CI/CD'],
        'Mobile Developer': ['React Native', 'Swift', 'Kotlin', 'Mobile SDKs'],
        'Machine Learning Engineer': ['Python', 'PyTorch', 'TensorFlow', 'Scikit-learn'],
        'Engineering Manager': ['System Architecture', 'Agile', 'Team Leadership', 'Code Review']
      };
      return techStackMap[selectedRole] || [selectedRole];
    }
    if (roleMode === 'custom') {
      return customTechStack
        ? customTechStack.split(',').map(s => s.trim()).filter(Boolean)
        : [customRole.trim()];
    }
    if (roleMode === 'jd') {
      return customTechStack
        ? customTechStack.split(',').map(s => s.trim()).filter(Boolean)
        : ['Target Job Description Skills'];
    }
    return ['General Programming'];
  };

  // Handle uploading and parsing a JD file (PDF or TXT)
  const handleJdFileUpload = async (file) => {
    if (!file) return;
    setIsParsingJd(true);
    setJdFileName(file.name);
    setJdUploadError('');

    try {
      const { text } = await extractTextFromDocument(file);

      if (text && text.trim().length > 0) {
        const cleaned = text.trim();
        setJobDescription(cleaned);
        setJdCharCount(cleaned.length);
        setJdUploadError('');

        // Suggest clean role title from filename if not yet filled
        if (!customRole) {
          const cleanName = file.name
            .replace(/\.[^/.]+$/, '')
            .replace(/[-_]/g, ' ')
            .replace(/\b(jd|job|description)\b/gi, '')
            .trim();
          if (cleanName) {
            setCustomRole(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
          }
        }
      } else {
        setJdUploadError(
          'No selectable text could be detected in this document. If it is a scanned image or photo, please copy and paste the Job Description text directly into the box.'
        );
      }
    } catch (err) {
      console.error('JD upload error:', err);
      setJdUploadError('Could not process this file. Please paste the Job Description text directly.');
    } finally {
      setIsParsingJd(false);
      // Reset input value so re-selecting the same file triggers onChange
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleStartInterview = async () => {
    const token = getActiveToken();
    if (!token) {
      openAuthModal({
        title: "Sign In to Start Interview",
        message: "Please log in or sign up to generate personalized AI interview questions and track your session performance.",
        redirectTo: '/interview/setup'
      });
      return;
    }

    const effectiveRole = getEffectiveRole();
    if (!effectiveRole) {
      alert('Please select or specify a target role title.');
      return;
    }

    if (roleMode === 'jd' && !jobDescription.trim()) {
      alert('Please paste or upload a Job Description to generate targeted questions.');
      return;
    }

    setIsLoading(true);
    try {
      const techStack = getEffectiveTechStack();
      
      const response = await fetch('/api/ai/generate-questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          jobRole: effectiveRole,
          experienceLevel: difficulty,
          techStack: techStack,
          jobDescription: roleMode === 'jd' ? jobDescription : '',
          resumeText: resumeText.trim(),
          resumeFileName: resumeFileName.trim(),
        })
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          logout();
          openAuthModal({
            title: "Session Expired",
            message: "Your session has expired. Please log in or sign up to continue.",
            redirectTo: '/interview/setup'
          });
          return;
        }
        throw new Error('Failed to generate interview questions');
      }
      
      const data = await response.json();
      
      if (data.interviewId) {
        sessionStorage.setItem('activeInterviewId', data.interviewId);
        sessionStorage.setItem('latestInterviewId', data.interviewId);
      }

      // Navigate to session and pass the generated questions
      navigate('/interview/session', { 
        state: { 
          interviewId: data.interviewId,
          questions: data.questions,
          role: effectiveRole,
          difficulty: difficulty,
          resumeFileName: data.resumeFileName || resumeFileName,
        } 
      });
    } catch (error) {
      console.error('Error starting interview:', error);
      alert('Failed to generate questions. Ensure backend is running and you are logged in.');
    } finally {
      setIsLoading(false);
    }
  };

  const effectiveRole = getEffectiveRole();
  const isStartDisabled = (
    isLoading || 
    !difficulty || 
    (roleMode === 'preset' && !selectedRole) ||
    (roleMode === 'custom' && !customRole.trim()) ||
    (roleMode === 'jd' && !jobDescription.trim())
  );

  return (
    <>
      <div className="space-y-6 animate-fade-in max-w-4xl mx-auto pb-36">
      <PageHeader
        title="Interview Setup"
        subtitle="Configure your mock interview by choosing a role, entering a custom title, or uploading a job description"
        actions={
          <Button
            variant="accent"
            icon={<ArrowRight size={16} />}
            onClick={handleStartInterview}
            disabled={isStartDisabled}
            isLoading={isLoading}
          >
            {isLoading ? 'Generating Tailored Questions...' : 'Start Interview'}
          </Button>
        }
      />

      {/* Role Selection Mode Tabs */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-surface-100">
              Target Position
            </h3>
            <p className="text-xs text-surface-400 font-light mt-0.5">
              Choose how you want the AI to formulate your interview questions
            </p>
          </div>
          <span className="text-xs text-primary-400 font-semibold px-2.5 py-1 rounded-lg bg-primary-500/10 border border-primary-500/20 self-start sm:self-auto">
            {roleMode === 'preset' ? 'Standard Profiles' : roleMode === 'custom' ? 'Custom Title' : 'JD Targeted'}
          </span>
        </div>

        {/* Segmented Mode Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-surface-900 border border-surface-800 mb-6">
          <button
            type="button"
            onClick={() => setRoleMode('preset')}
            className={cn(
              "flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              roleMode === 'preset'
                ? "bg-primary-600 text-white shadow-glow-sm"
                : "text-surface-400 hover:text-surface-200 hover:bg-surface-800/60"
            )}
          >
            <Sparkles size={16} />
            <span>Popular Roles</span>
          </button>

          <button
            type="button"
            onClick={() => setRoleMode('custom')}
            className={cn(
              "flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              roleMode === 'custom'
                ? "bg-primary-600 text-white shadow-glow-sm"
                : "text-surface-400 hover:text-surface-200 hover:bg-surface-800/60"
            )}
          >
            <PenTool size={16} />
            <span>Custom Role</span>
          </button>

          <button
            type="button"
            onClick={() => setRoleMode('jd')}
            className={cn(
              "flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              roleMode === 'jd'
                ? "bg-primary-600 text-white shadow-glow-sm"
                : "text-surface-400 hover:text-surface-200 hover:bg-surface-800/60"
            )}
          >
            <FileText size={16} />
            <span>Paste / Upload JD</span>
          </button>
        </div>

        {/* TAB 1: Popular Preset Roles */}
        {roleMode === 'preset' && (
          <div className="space-y-3">
            <RoleSelector selected={selectedRole} onSelect={setSelectedRole} />
            <p className="text-xs text-surface-400 font-light pt-2">
              Questions will cover industry-standard technical depth, architecture, and behavioral situations for this role.
            </p>
          </div>
        )}

        {/* TAB 2: Custom Role */}
        {roleMode === 'custom' && (
          <div className="space-y-4 pt-1 animate-fade-in">
            <Input
              label="Job Role / Title"
              placeholder="e.g. iOS Engineer, Site Reliability Engineer, AI Researcher, Product Manager"
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
              required
            />

            <Input
              label="Key Technologies / Focus Areas (Optional)"
              placeholder="e.g. Swift, UIKit, CoreData, Combine or Python, FastAPI, Docker, AWS"
              value={customTechStack}
              onChange={(e) => setCustomTechStack(e.target.value)}
            />

            <div className="p-3.5 rounded-xl bg-surface-900/60 border border-surface-800 text-xs text-surface-400 font-light flex items-center gap-2.5">
              <Sparkles size={16} className="text-primary-400 shrink-0" />
              <span>
                The AI will tailor specific technical problem-solving and architectural scenarios around your custom title.
              </span>
            </div>
          </div>
        )}

        {/* TAB 3: Paste or Upload JD */}
        {roleMode === 'jd' && (
          <div className="space-y-4 pt-1 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
              <div>
                <h4 className="text-sm font-semibold text-surface-200">
                  Target Job Description (JD)
                </h4>
                <p className="text-xs text-surface-400 font-light">
                  Paste the requirements from LinkedIn/Indeed, or upload the JD file.
                </p>
              </div>

              {/* Upload JD File Button */}
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleJdFileUpload(e.target.files[0])}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  loading={isParsingJd}
                  icon={<Upload size={14} />}
                  className="text-xs shrink-0"
                >
                  {isParsingJd ? 'Extracting Text...' : 'Upload JD (PDF/TXT)'}
                </Button>
              </div>
            </div>

            {/* Upload Error Banner */}
            {jdUploadError && (
              <div className="flex items-start justify-between gap-3 p-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-xs text-danger-300 animate-fade-in">
                <div className="flex items-start gap-2">
                  <AlertCircle size={16} className="text-danger-400 shrink-0 mt-0.5" />
                  <span>{jdUploadError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setJdUploadError('')}
                  className="text-danger-400 hover:text-danger-200 p-0.5 shrink-0"
                  title="Dismiss error"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* Uploaded File Badge */}
            {jdFileName && !jdUploadError && (
              <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs animate-fade-in">
                <div className="flex items-center gap-2 truncate">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                  <span className="text-emerald-300 font-medium truncate">
                    Loaded from: {jdFileName}
                  </span>
                  {jdCharCount > 0 && (
                    <span className="text-emerald-400/80 text-[11px] shrink-0 font-mono">
                      ({jdCharCount.toLocaleString()} chars)
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setJdFileName('');
                    setJobDescription('');
                    setJdCharCount(0);
                  }}
                  className="text-surface-400 hover:text-surface-200 transition-colors p-1"
                  title="Remove file"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            <Textarea
              rows={6}
              placeholder="Paste the Job Description here (responsibilities, required qualifications, frameworks, tools, etc.)..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="font-mono text-xs leading-relaxed"
            />

            <Input
              label="Role Title (Optional - defaults to title found in JD)"
              placeholder="e.g. Senior iOS Developer - FinTech"
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
            />
          </div>
        )}
      </Card>

      {/* Candidate Resume & Background Card */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-surface-100">
                Candidate Resume & Background
              </h3>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Recommended
              </span>
            </div>
            <p className="text-xs text-surface-400 font-light mt-0.5">
              AMIE reviews your actual projects and experiences, starting the interview with your background introduction
            </p>
          </div>

          {/* Upload / Replace Resume Button */}
          <div>
            <input
              type="file"
              ref={resumeFileInputRef}
              accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleResumeFileUpload(e.target.files[0])}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => resumeFileInputRef.current?.click()}
              loading={isParsingResume}
              icon={<Upload size={14} />}
              className="text-xs shrink-0"
            >
              {isParsingResume ? 'Reading Resume...' : resumeFileName ? 'Upload Different Resume' : 'Attach Resume (PDF/TXT)'}
            </Button>
          </div>
        </div>

        {/* Resume Upload Error Banner */}
        {resumeUploadError && (
          <div className="flex items-start justify-between gap-3 p-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-xs text-danger-300 mb-4 animate-fade-in">
            <div className="flex items-start gap-2">
              <AlertCircle size={16} className="text-danger-400 shrink-0 mt-0.5" />
              <span>{resumeUploadError}</span>
            </div>
            <button
              type="button"
              onClick={() => setResumeUploadError('')}
              className="text-danger-400 hover:text-danger-200 p-0.5 shrink-0"
              title="Dismiss error"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Attached Resume Status View */}
        {resumeFileName ? (
          <div className="p-4 rounded-xl bg-surface-900 border border-surface-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center shrink-0">
                <FileCheck size={20} className="text-primary-400" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-surface-200 truncate">
                    {resumeFileName}
                  </p>
                  {savedResume && savedResume.fileName === resumeFileName && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-medium border border-emerald-500/30">
                      Profile Resume
                    </span>
                  )}
                  {resumeCharCount > 0 && (
                    <span className="text-[11px] text-surface-400 font-mono">
                      ({resumeCharCount.toLocaleString()} chars)
                    </span>
                  )}
                </div>
                <p className="text-xs text-surface-400 font-light mt-0.5">
                  Question 1 will ask for your introduction, and subsequent questions will probe your listed projects and architectural trade-offs.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  setResumeFileName('');
                  setResumeText('');
                  setResumeCharCount(0);
                }}
                className="text-xs text-surface-400 hover:text-danger-400 transition-colors px-2 py-1 cursor-pointer"
                title="Detach resume from this session"
              >
                Detach
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-surface-900/60 border border-dashed border-surface-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-surface-800/80 flex items-center justify-center shrink-0">
                <FileText size={20} className="text-surface-400" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-medium text-surface-300">
                  No resume attached
                </p>
                <p className="text-xs text-surface-500 font-light mt-0.5">
                  Attach a custom resume here, or upload one in your <Link to="/profile" className="text-primary-400 underline hover:text-primary-300">Profile</Link> to automatically personalize every mock session.
                </p>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Difficulty Level Card */}
      <Card className="p-6">
        <h3 className="text-base sm:text-lg font-bold text-surface-100 mb-1">
          Difficulty Level
        </h3>
        <p className="text-xs text-surface-400 font-light mb-4">
          Select the seniority challenge level for your mock session
        </p>
        <DifficultyPicker selected={difficulty} onSelect={setDifficulty} />
      </Card>

      {/* Additional Settings Card */}
      <Card className="p-6">
        <h3 className="text-base sm:text-lg font-bold text-surface-100 mb-4 flex items-center gap-2">
          <Settings2 size={18} className="text-surface-400" />
          Additional Settings
        </h3>
        <div className="max-w-md">
          <Select
            label="Number of Questions"
            value={questionCount}
            onChange={(e) => setQuestionCount(e.target.value)}
            options={[
              { value: '5', label: '5 Questions (Standard)' },
              { value: '10', label: '10 Questions (Comprehensive)' },
            ]}
          />
        </div>
      </Card>

      </div>

      {/* Floating Ready to Start Dock (Directly fixed to viewport, aligned with sidebar & content cards) */}
      <div 
        className={cn(
          "fixed bottom-6 right-0 z-40 transition-all duration-300 ease-out px-6 lg:px-10 pointer-events-none",
          isCollapsed ? "left-0 lg:left-[72px]" : "left-0 lg:left-[280px]",
          showStickyStart 
            ? "opacity-100 translate-y-0" 
            : "opacity-0 translate-y-4"
        )}
      >
        <div className="max-w-[1440px] mx-auto">
          <div className="max-w-4xl mx-auto">
            <Card className="p-6 sm:p-7 bg-surface-900/95 backdrop-blur-xl border border-primary-500/40 shadow-2xl shadow-black/80 pointer-events-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-surface-100 flex items-center gap-2">
                    <Sparkles size={18} className="text-primary-400" />
                    Ready to Start?
                  </h3>
                  <p className="text-xs text-surface-400 font-light mt-1">
                    {effectiveRole ? `Configured for ${effectiveRole}` : 'Select a target role above'} • <span className="text-primary-400 font-semibold">{difficulty.toUpperCase()}</span> • {questionCount} Questions
                  </p>
                </div>

                <Button
                  variant="accent"
                  size="lg"
                  icon={<ArrowRight size={18} />}
                  onClick={handleStartInterview}
                  disabled={isStartDisabled}
                  isLoading={isLoading}
                  className="w-full sm:w-auto shadow-glow-sm px-8 shrink-0"
                >
                  {isLoading ? 'Generating Questions...' : 'Start Interview'}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}

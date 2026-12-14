import { useState, useRef } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { Card, Button } from '../../../components/ui';
import { FileText, FileCheck, Upload, Trash2, Loader2, Check, AlertCircle } from 'lucide-react';
import { extractTextFromDocument } from '../../../lib/pdfTextExtractor';
import { getActiveToken } from '../../../context/AuthContext';

/**
 * Compact, sleek Interview Resume card on Profile page.
 * Matches the horizontal aesthetic of ProfileHeader without bulky dashed dropzones.
 */
export default function ProfileResumeCard({ className }) {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setFeedback({ type: 'error', message: 'File must be under 8MB.' });
      return;
    }

    setIsProcessing(true);
    setFeedback(null);

    try {
      const { text } = await extractTextFromDocument(file);
      if (!text || text.trim().length < 30) {
        throw new Error('Could not extract readable text. Please ensure it is a text-based PDF or TXT file.');
      }

      const cleanText = text.trim();
      const token = getActiveToken();

      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          resumeFileName: file.name,
          resumeText: cleanText,
        })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.message || 'Failed to save resume');
      }

      updateUser({
        resumeFileName: resData.resumeFileName,
        resumeText: resData.resumeText,
        resumeUpdatedAt: resData.resumeUpdatedAt,
      });

      setFeedback({ type: 'success', message: 'Interview resume saved!' });
      setTimeout(() => setFeedback(null), 3500);
    } catch (err) {
      console.error('Error saving profile resume:', err);
      setFeedback({ type: 'error', message: err.message || 'Failed to upload resume' });
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveResume = async () => {
    if (!window.confirm("Remove your interview resume from your profile?")) {
      return;
    }

    setIsRemoving(true);
    setFeedback(null);

    try {
      const token = getActiveToken();
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          resumeFileName: '',
          resumeText: '',
        })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.message || 'Failed to remove resume');
      }

      updateUser({
        resumeFileName: '',
        resumeText: '',
        resumeUpdatedAt: null,
      });

      setFeedback({ type: 'success', message: 'Resume removed from profile.' });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      console.error('Error removing resume:', err);
      setFeedback({ type: 'error', message: err.message || 'Failed to remove resume' });
    } finally {
      setIsRemoving(false);
    }
  };

  const hasResume = Boolean(user?.resumeFileName && user?.resumeText);

  return (
    <Card className={className}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept=".pdf,.txt,.text,.md"
        className="hidden"
        disabled={isProcessing || isRemoving}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Icon & Info */}
        <div className="flex items-center gap-4 min-w-0">
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
            hasResume 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
              : 'bg-primary-500/10 border-primary-500/20 text-primary-400'
          }`}>
            {isProcessing ? (
              <Loader2 size={20} className="animate-spin text-primary-400" />
            ) : hasResume ? (
              <FileCheck size={20} />
            ) : (
              <FileText size={20} />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-semibold text-surface-100">
                Interview Resume
              </h3>
              {hasResume && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-medium border border-emerald-500/30">
                  Active for Interviews
                </span>
              )}
            </div>

            <p className="text-xs text-surface-400 truncate mt-0.5">
              {hasResume ? (
                <>
                  <span className="font-medium text-surface-200">{user.resumeFileName}</span>
                  {user.resumeUpdatedAt && (
                    <span className="text-surface-500"> • Saved {new Date(user.resumeUpdatedAt).toLocaleDateString()}</span>
                  )}
                </>
              ) : (
                'Attach your resume (PDF/TXT) to personalize mock interview questions and project deep-dives.'
              )}
            </p>

            {feedback && (
              <div className={`text-xs mt-1 flex items-center gap-1.5 ${
                feedback.type === 'success' ? 'text-emerald-400' : 'text-danger-400'
              }`}>
                {feedback.type === 'success' ? <Check size={13} /> : <AlertCircle size={13} />}
                <span>{feedback.message}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          {hasResume ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing || isRemoving}
                icon={isProcessing ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              >
                {isProcessing ? 'Saving...' : 'Replace'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemoveResume}
                disabled={isProcessing || isRemoving}
                className="text-surface-400 hover:text-danger-400"
                icon={isRemoving ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
              >
                Remove
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              icon={isProcessing ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            >
              {isProcessing ? 'Parsing...' : 'Upload Resume'}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

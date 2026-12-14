import { useState, useRef } from 'react';
import { Card, ProgressBar, Button } from '../../../components/ui';
import { cn } from '../../../lib/utils';
import { Upload, FileText, CheckCircle, RefreshCw } from 'lucide-react';

/**
 * Resume file uploader with drag & drop zone.
 */
export default function ResumeUploader({ 
  className, 
  isUploading = false, 
  isAnalyzed = false,
  fileName = '',
  onUpload,
  onReset,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUpload?.(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload?.(e.target.files[0]);
    }
  };

  if (isAnalyzed) {
    return (
      <Card className={cn('bg-emerald-500/5 border-emerald-500/20 p-5', className)}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <CheckCircle size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-surface-100">
                  {fileName || "Resume Scanned Successfully"}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  Scanned
                </span>
              </div>
              <p className="text-xs text-surface-400 font-light mt-0.5">
                AI diagnostic feedback and score are displayed below.
              </p>
            </div>
          </div>
          {onReset && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onReset} 
              icon={<RefreshCw size={13} />}
              className="text-xs shrink-0 self-start sm:self-auto"
            >
              Analyze Another
            </Button>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card className={cn('p-6 sm:p-8', className)}>
      <input 
        type="file" 
        className="hidden" 
        ref={inputRef}
        onChange={handleChange}
        accept=".pdf"
      />
      
      <div 
        className={cn(
          "border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-all",
          isDragging ? "border-primary-500 bg-primary-500/5" : "border-surface-700/80 hover:border-primary-500/50 bg-surface-800/10",
          isUploading ? "pointer-events-none opacity-80" : "cursor-pointer group"
        )}
        onClick={() => !isUploading && inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {isUploading ? (
          <div className="max-w-xs mx-auto py-4">
            <div className="w-12 h-12 rounded-2xl bg-primary-500/10 text-primary-400 flex items-center justify-center mx-auto mb-4 border border-primary-500/20 animate-pulse">
              <FileText size={24} />
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-surface-200">Parsing & Analyzing Resume...</span>
              <span className="text-xs text-primary-400 font-semibold animate-pulse">Processing</span>
            </div>
            <ProgressBar value={100} max={100} color="primary" className="h-1.5 [&>div]:animate-pulse" showLabel={false} />
            <p className="text-xs text-surface-400 font-light mt-3">
              Running Groq LLM diagnostics on formatting, ATS score, and tech skills...
            </p>
          </div>
        ) : (
          <>
            <div className="p-4 rounded-2xl bg-primary-500/10 text-primary-400 border border-primary-500/20 w-fit mx-auto mb-4 group-hover:scale-110 transition-transform shadow-glow-sm">
              <Upload size={28} />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-surface-100 mb-1">
              Upload Your Resume (PDF)
            </h3>
            <p className="text-xs sm:text-sm text-surface-400 font-light mb-4 max-w-md mx-auto">
              Drag and drop your file here, or click to browse from your computer.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-800/60 border border-surface-700/60 text-[11px] text-surface-400 font-light">
              <span>PDF format only</span>
              <span>•</span>
              <span>Max 5MB</span>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}

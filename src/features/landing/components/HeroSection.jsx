import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function HeroSection() {
  return (
    <section className="relative pt-16 pb-14 sm:pt-24 sm:pb-20 overflow-hidden bg-surface-950 text-surface-100 text-center transition-colors duration-200">
      {/* Background ambient lighting */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-20 dark:opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(99, 102, 241, 0.25) 1px, transparent 1px)',
          backgroundSize: '32px 32px'
        }}
      />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[650px] h-[350px] bg-gradient-to-b from-primary-600/15 via-indigo-500/10 to-transparent blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-8">
        {/* Top Status Pill */}
        <div className="flex justify-center mb-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-900 border border-surface-700 shadow-sm text-xs font-medium text-surface-300">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-surface-200">AI-Powered Behavioral & Technical Practice</span>
            <span className="text-surface-500">•</span>
            <span className="text-primary-500 font-medium">Free & Private</span>
          </div>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.03em] leading-[1.12] text-surface-100 mb-5">
          Master Your Next{' '}
          <span className="bg-gradient-to-r from-primary-500 via-indigo-400 to-accent-500 bg-clip-text text-transparent">
            Tech Interview.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg text-surface-400 font-light max-w-2xl mx-auto leading-relaxed mb-8">
          Practice realistic coding, system design, and behavioral questions on camera. Get immediate, actionable feedback on your technical accuracy, speaking pace, and confidence.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-10">
          <Link
            to="/interview/setup"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full font-semibold text-sm sm:text-base text-white bg-primary-600 hover:bg-primary-500 shadow-[0_0_25px_-3px_rgba(99,102,241,0.5)] transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            Start Free Mock Session <ArrowRight size={17} />
          </Link>
          <Link
            to="/resume-analysis"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-medium text-sm sm:text-base text-surface-200 bg-surface-900 hover:bg-surface-800 border border-surface-700 shadow-sm transition-all duration-200"
          >
            <ShieldCheck size={17} className="text-primary-500" />
            Upload Resume for ATS Score
          </Link>
        </div>

        {/* Value Highlights Pill Row */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-surface-400 font-normal">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-emerald-500" />
            On-camera speaking practice
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-emerald-500" />
            Instant score & feedback
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-emerald-500" />
            100% private in your browser
          </span>
        </div>
      </div>
    </section>
  );
}

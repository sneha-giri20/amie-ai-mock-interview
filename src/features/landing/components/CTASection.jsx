import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, CheckCircle } from 'lucide-react';

export default function CTASection() {
  return (
    <section className="py-14 sm:py-18 bg-surface-950 relative overflow-hidden border-t border-surface-800 transition-colors duration-200" aria-label="Call to action">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 relative z-10">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-primary-950 via-primary-900 to-indigo-950 border border-primary-500/30 p-8 sm:p-12 text-center shadow-2xl">
          {/* Subtle background glow */}
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <div className="absolute top-0 left-1/3 w-80 h-80 bg-primary-400 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-accent-400 rounded-full blur-3xl" />
          </div>
          
          <div className="relative z-10 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-primary-200 mb-3 backdrop-blur-md">
              <Sparkles size={13} />
              <span>Ready When You Are</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-3 tracking-tight">
              Walk Into Your Next Interview With Total Confidence.
            </h2>
            <p className="text-xs sm:text-sm text-primary-100/90 mb-6 font-light leading-relaxed">
              Experience the pressure, polish your answers, and fix your blind spots before you sit in front of real hiring managers.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-6">
              <Link 
                to="/interview/setup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full font-bold text-sm sm:text-base bg-white !text-slate-950 hover:bg-slate-100 shadow-xl transition-all duration-200 hover:scale-105"
              >
                Start Practice Session <ArrowRight size={17} />
              </Link>
              <Link
                to="/resume-analysis"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full font-medium text-sm sm:text-base text-white hover:text-white/80 border border-white/30 hover:border-white/50 hover:bg-white/10 transition-all duration-200"
              >
                Scan Your Resume First
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-primary-200/80">
              <span className="flex items-center gap-1.5">
                <CheckCircle size={13} className="text-emerald-400" /> Free to use
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle size={13} className="text-emerald-400" /> 100% private in browser
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle size={13} className="text-emerald-400" /> Instant score feedback
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SampleReportSection() {
  return (
    <section id="sample-report" className="py-14 sm:py-18 bg-surface-950 relative overflow-hidden border-t border-surface-800 transition-colors duration-200" aria-label="Sample feedback report">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[250px] bg-primary-600/10 blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 sm:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Post-Session Diagnostic
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-surface-100 mt-2.5 mb-2.5">
            See Exactly Where You Stand
          </h2>
          <p className="text-xs sm:text-sm text-surface-400 font-light leading-relaxed">
            Stop wondering why companies pass on candidates. Walk away with clear metric scores and actionable tips to fix your blind spots.
          </p>
        </div>

        {/* Realistic Mock Scorecard Card */}
        <div className="rounded-2xl border border-surface-700 bg-surface-900 backdrop-blur-xl p-6 sm:p-8 shadow-xl">
          {/* Top Score Banner */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 pb-6 border-b border-surface-800">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-700 flex flex-col items-center justify-center text-white shadow-lg shrink-0">
                <span className="text-2xl font-black">88</span>
                <span className="text-[9px] uppercase font-mono tracking-wider opacity-80">/ 100</span>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <h3 className="text-lg sm:text-xl font-bold text-surface-100">Interview Readiness: Strong</h3>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[11px] font-semibold border border-emerald-500/20">
                    Passed
                  </span>
                </div>
                <p className="text-xs text-surface-400 font-light">
                  Frontend Engineering · 5 Questions Completed · 22 Mins
                </p>
              </div>
            </div>

            <Link
              to="/interview/setup"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-primary-600 text-white hover:bg-primary-500 transition-colors shadow-md shrink-0"
            >
              Get Your Score <ArrowRight size={13} />
            </Link>
          </div>

          {/* 3 Key Metric Gauges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 my-6">
            <div className="p-3.5 rounded-xl bg-surface-950 border border-surface-800">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs text-surface-400 font-medium">Technical Knowledge</span>
                <span className="text-xs font-bold text-primary-500">92%</span>
              </div>
              <div className="w-full bg-surface-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-primary-500 h-full rounded-full" style={{ width: '92%' }} />
              </div>
              <p className="text-[11px] text-surface-500 mt-1.5 font-light">
                Strong conceptual depth and clean trade-off analysis.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-950 border border-surface-800">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs text-surface-400 font-medium">Communication & Pace</span>
                <span className="text-xs font-bold text-emerald-500">86%</span>
              </div>
              <div className="w-full bg-surface-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '86%' }} />
              </div>
              <p className="text-[11px] text-surface-500 mt-1.5 font-light">
                Natural 134 WPM pace, clear tone throughout.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-950 border border-surface-800">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs text-surface-400 font-medium">Confidence & Eye Contact</span>
                <span className="text-xs font-bold text-accent-500">87%</span>
              </div>
              <div className="w-full bg-surface-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-accent-500 h-full rounded-full" style={{ width: '87%' }} />
              </div>
              <p className="text-[11px] text-surface-500 mt-1.5 font-light">
                Maintained steady eye contact with upright posture.
              </p>
            </div>
          </div>

          {/* Detailed Strengths & Tips */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-4 border-t border-surface-800">
            {/* What went well */}
            <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-500 mb-2">
                <CheckCircle2 size={15} />
                <span>What You Did Really Well:</span>
              </div>
              <ul className="space-y-1.5 text-xs text-surface-300 font-light leading-relaxed">
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-500 font-bold">•</span>
                  <span>Structured answers with a high-level overview before diving into details.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-500 font-bold">•</span>
                  <span>Proactively mentioned memory leaks and cleanup when discussing component lifecycle.</span>
                </li>
              </ul>
            </div>

            {/* What to improve */}
            <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-500 mb-2">
                <AlertCircle size={15} />
                <span>Tips for Your Real Interview:</span>
              </div>
              <ul className="space-y-1.5 text-xs text-surface-300 font-light leading-relaxed">
                <li className="flex items-start gap-1.5">
                  <span className="text-amber-500 font-bold">•</span>
                  <span>Take a 2-second breath before answering complex questions instead of filling pauses with "um".</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-amber-500 font-bold">•</span>
                  <span>Remember to state time and space complexity upfront before explaining your algorithm.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

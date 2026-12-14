import { Mic2, RefreshCw, Zap, ShieldCheck } from 'lucide-react';

export default function BenefitsSection() {
  const benefits = [
    {
      icon: <Mic2 size={20} className="text-primary-500" />,
      title: 'Practice Speaking Under Pressure',
      description: 'Most candidates fail interviews because explaining complex ideas out loud on camera feels awkward. AMIE builds that muscle memory.',
    },
    {
      icon: <Zap size={20} className="text-amber-500" />,
      title: 'Instant, Objective Critique',
      description: 'Companies rarely give constructive feedback after rejection emails. Here, you get immediate scores on your pacing and accuracy.',
    },
    {
      icon: <RefreshCw size={20} className="text-emerald-500" />,
      title: 'Unlimited Practice & Retries',
      description: 'Replay questions, test different explanation styles, and practice as many sessions as you need until you feel calm and articulate.',
    },
    {
      icon: <ShieldCheck size={20} className="text-cyan-500" />,
      title: '100% Judgment-Free & Private',
      description: 'Practice safely without the fear of making mistakes in front of human interviewers. Analysis runs locally in your browser.',
    },
  ];

  return (
    <section className="py-14 sm:py-18 bg-surface-950 relative border-t border-surface-800 transition-colors duration-200" aria-label="Core benefits">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-500 bg-primary-500/10 px-3 py-1 rounded-full border border-primary-500/20">
            Why It Works
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-surface-100 mt-2.5 mb-2.5">
            Why Practicing Out Loud Beats Reading Docs
          </h2>
          <p className="text-xs sm:text-sm text-surface-400 font-light leading-relaxed">
            Reading prep guides only prepares your eyes. Real interviews test your voice, presence, and ability to think on your feet.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {benefits.map((b) => (
            <div
              key={b.title}
              className="p-5 rounded-2xl bg-surface-900 border border-surface-700 shadow-sm hover:border-primary-500/30 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="p-2.5 rounded-xl bg-surface-800 w-fit mb-3.5">
                  {b.icon}
                </div>
                <h3 className="text-sm font-bold text-surface-100 mb-1.5">
                  {b.title}
                </h3>
                <p className="text-xs text-surface-400 leading-relaxed font-light">
                  {b.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

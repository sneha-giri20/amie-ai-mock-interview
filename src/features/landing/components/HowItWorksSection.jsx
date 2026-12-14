import { Target, Video, Award, ArrowRight } from 'lucide-react';

export default function HowItWorksSection() {
  const steps = [
    {
      step: '01',
      icon: <Target size={22} className="text-primary-500" />,
      title: 'Pick Your Role or Drop Your Resume',
      description: 'Choose from frontend, backend, or full-stack, or upload your resume PDF to have questions tailored to your actual skills and projects.',
    },
    {
      step: '02',
      icon: <Video size={22} className="text-accent-500" />,
      title: 'Answer Out Loud on Camera',
      description: 'Experience realistic interview conditions. Speak through your answers out loud while the app assesses your clarity, pacing, and eye contact.',
    },
    {
      step: '03',
      icon: <Award size={22} className="text-emerald-500" />,
      title: 'Get Instant Score & Tips',
      description: 'Receive a comprehensive score breakdown immediately after your session with actionable advice to polish your delivery before interview day.',
    },
  ];

  return (
    <section id="how-it-works" className="py-14 sm:py-18 bg-surface-950 relative border-t border-surface-800 transition-colors duration-200" aria-label="How it works">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-500 bg-primary-500/10 px-3 py-1 rounded-full border border-primary-500/20">
            Simple 3-Step Process
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-surface-100 mt-2.5 mb-2.5">
            How You Practice & Improve
          </h2>
          <p className="text-xs sm:text-sm text-surface-400 font-light leading-relaxed">
            No complicated setup. Just pick a topic, answer out loud, and walk away with clear insights to help you pass.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((item, idx) => (
            <div
              key={item.step}
              className="relative p-6 rounded-2xl bg-surface-900 border border-surface-700 shadow-sm hover:border-primary-500/40 transition-all duration-200 group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 rounded-xl bg-surface-800 group-hover:scale-105 transition-transform">
                    {item.icon}
                  </div>
                  <span className="font-mono text-xl font-extrabold text-surface-500 group-hover:text-primary-500 transition-colors">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-base font-bold text-surface-100 mb-2">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-surface-400 leading-relaxed font-light">
                  {item.description}
                </p>
              </div>

              <div className="pt-4 mt-5 border-t border-surface-800">
                <span className="text-xs text-primary-500 font-medium group-hover:translate-x-1 inline-flex items-center gap-1 transition-transform">
                  Step {idx + 1} of 3 <ArrowRight size={12} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

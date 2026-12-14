import { Code2, Layers, MessageSquareQuote, FileText, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PracticeModesSection() {
  const modes = [
    {
      icon: <Code2 size={22} className="text-primary-500" />,
      title: 'Technical & Coding Concepts',
      desc: 'Master core technical concepts, language fundamentals, and real-world coding challenges hiring managers always ask.',
      sample: '"Explain how garbage collection handles circular references in modern runtimes."',
      action: 'Practice Technical',
      link: '/interview/setup'
    },
    {
      icon: <Layers size={22} className="text-indigo-500" />,
      title: 'System Design & Architecture',
      desc: 'Learn how to structure high-level diagrams, balance database tradeoffs, design clean APIs, and explain scaling bottlenecks.',
      sample: '"How would you design a real-time notification service for 10M active users?"',
      action: 'Practice System Design',
      link: '/interview/setup'
    },
    {
      icon: <MessageSquareQuote size={22} className="text-accent-500" />,
      title: 'Behavioral & Leadership (STAR)',
      desc: 'Practice answering tough cultural questions using Situation, Task, Action, and Result so your answers sound structured and impactful.',
      sample: '"Tell me about a time you strongly disagreed with a senior engineer\'s design."',
      action: 'Practice Behavioral',
      link: '/interview/setup'
    },
    {
      icon: <FileText size={22} className="text-cyan-500" />,
      title: 'Resume Project Defense',
      desc: 'Drop your resume PDF. The AI extracts your listed projects and challenges you on your actual design decisions, just like a hiring team.',
      sample: '"On your resume you built an e-commerce API. How did you prevent double-charging?"',
      action: 'Upload Your Resume',
      link: '/resume-analysis'
    },
  ];

  return (
    <section id="modes" className="py-14 sm:py-18 bg-surface-950 relative border-t border-surface-800 transition-colors duration-200" aria-label="Practice rounds">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-500 bg-primary-500/10 px-3 py-1 rounded-full border border-primary-500/20">
            Comprehensive Prep
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-surface-100 mt-2.5 mb-2.5">
            Prepare for Every Round
          </h2>
          <p className="text-xs sm:text-sm text-surface-400 font-light leading-relaxed">
            Interviews aren't just coding problems. Practice the full spectrum of questions to make sure there are no surprises on interview day.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {modes.map((mode) => (
            <div
              key={mode.title}
              className="p-6 rounded-2xl bg-surface-900 border border-surface-700 shadow-sm hover:border-primary-500/40 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="p-2.5 rounded-xl bg-surface-800 w-fit mb-4">
                  {mode.icon}
                </div>
                <h3 className="text-lg font-bold text-surface-100 mb-1.5">
                  {mode.title}
                </h3>
                <p className="text-xs sm:text-sm text-surface-400 font-light leading-relaxed mb-4">
                  {mode.desc}
                </p>

                {/* Sample Prompt Box */}
                <div className="p-3 rounded-xl bg-surface-950 border border-surface-800 text-xs font-mono text-surface-300 italic mb-5">
                  {mode.sample}
                </div>
              </div>

              <Link
                to={mode.link}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-500 hover:text-primary-600 transition-colors pt-3.5 border-t border-surface-800"
              >
                {mode.action} <ArrowRight size={13} />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

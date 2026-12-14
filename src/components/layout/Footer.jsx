import { Link } from 'react-router-dom';
import Logo from '../shared/Logo';
import { ArrowUpRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-surface-900 border-t border-surface-800 pt-10 pb-8 px-6 sm:px-8 transition-colors duration-200">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-surface-800">
          {/* Brand Info */}
          <div className="max-w-md">
            <Logo size="md" className="mb-2" />
            <p className="text-xs text-surface-400 leading-relaxed font-light">
              An intelligent mock interview platform helping candidates practice technical questions, speak with confidence on camera, and get instant feedback.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm">
            <a href="#how-it-works" className="text-surface-400 hover:text-surface-100 transition-colors">
              How It Works
            </a>
            <a href="#sample-report" className="text-surface-400 hover:text-surface-100 transition-colors">
              Score Report
            </a>
            <a href="#modes" className="text-surface-400 hover:text-surface-100 transition-colors">
              Interview Rounds
            </a>
            <Link to="/resume-analysis" className="text-surface-400 hover:text-surface-100 transition-colors flex items-center gap-1">
              Resume ATS <ArrowUpRight size={13} className="text-surface-500" />
            </Link>
            <Link to="/interview/setup" className="text-surface-400 hover:text-surface-100 transition-colors flex items-center gap-1">
              Start Practice <ArrowUpRight size={13} className="text-surface-500" />
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-surface-500">
          <p>
            © {new Date().getFullYear()} AMIE Mock Interview. Built to help engineers interview with confidence.
          </p>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-surface-400">
              🔒 100% Private (No video recorded or stored)
            </span>
            <span className="text-surface-500">•</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              All systems online
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { Link } from 'react-router-dom';
import Logo from '../../../components/shared/Logo';
import ThemeToggle from '../../../components/shared/ThemeToggle';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-surface-950/85 backdrop-blur-xl border-b border-surface-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 h-18 flex items-center justify-between">
        <Logo size="md" />
        
        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <a href="#how-it-works" className="text-xs sm:text-sm font-medium text-surface-400 hover:text-surface-100 transition-colors">
            How It Works
          </a>
          <a href="#sample-report" className="text-xs sm:text-sm font-medium text-surface-400 hover:text-surface-100 transition-colors">
            Score Report
          </a>
          <a href="#modes" className="text-xs sm:text-sm font-medium text-surface-400 hover:text-surface-100 transition-colors">
            Interview Rounds
          </a>
          <Link to="/resume-analysis" className="text-xs sm:text-sm font-medium text-surface-400 hover:text-surface-100 transition-colors">
            Resume Check
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          <Link 
            to="/login" 
            className="text-xs sm:text-sm font-medium text-surface-300 hover:text-surface-100 px-3.5 py-2 rounded-full hover:bg-surface-800 transition-colors"
          >
            Log In
          </Link>
          <Link 
            to="/interview/setup" 
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white px-5 py-2.5 rounded-full bg-primary-600 hover:bg-primary-500 shadow-[0_0_20px_-3px_rgba(99,102,241,0.5)] transition-all duration-200 hover:scale-[1.02]"
          >
            Practice Now <ArrowRight size={14} />
          </Link>
        </div>

        {/* Mobile Menu Actions */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button 
            className="p-2 text-surface-300 hover:text-surface-100 cursor-pointer"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-surface-800 bg-surface-950 px-6 py-5 space-y-4 shadow-2xl">
          <nav className="flex flex-col gap-3">
            <a 
              href="#how-it-works" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-sm font-medium text-surface-400 hover:text-surface-100 py-1"
            >
              How It Works
            </a>
            <a 
              href="#sample-report" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-sm font-medium text-surface-400 hover:text-surface-100 py-1"
            >
              Score Report
            </a>
            <a 
              href="#modes" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-sm font-medium text-surface-400 hover:text-surface-100 py-1"
            >
              Interview Rounds
            </a>
            <Link 
              to="/resume-analysis" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-sm font-medium text-surface-400 hover:text-surface-100 py-1"
            >
              Resume Check
            </Link>
          </nav>
          <div className="flex flex-col gap-2 pt-4 border-t border-surface-800">
            <Link 
              to="/login" 
              className="text-center py-2.5 rounded-full border border-surface-700 text-sm font-medium text-surface-200"
            >
              Log In
            </Link>
            <Link 
              to="/interview/setup" 
              className="text-center py-2.5 rounded-full bg-primary-600 text-sm font-semibold text-white"
            >
              Practice Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

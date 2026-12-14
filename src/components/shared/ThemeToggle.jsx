import { useState, useRef, useEffect } from 'react';
import { Moon, Sun, Monitor, Check } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { cn } from '../../lib/utils';

/**
 * 3-Way Theme Selector: Light, Dark, System Default.
 */
export default function ThemeToggle({ className }) {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const options = [
    {
      value: 'light',
      label: 'Light',
      icon: <Sun size={15} className="text-amber-500" />,
    },
    {
      value: 'dark',
      label: 'Dark',
      icon: <Moon size={15} className="text-primary-400" />,
    },
    {
      value: 'system',
      label: 'System',
      icon: <Monitor size={15} className="text-cyan-400" />,
    },
  ];

  // Active icon on trigger button
  const currentIcon = () => {
    if (theme === 'system') {
      return <Monitor size={17} className="text-cyan-400" />;
    }
    if (theme === 'light') {
      return <Sun size={17} className="text-amber-500" />;
    }
    return <Moon size={17} className="text-primary-400" />;
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* Theme Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Theme selector"
        title={`Theme: ${theme.charAt(0).toUpperCase() + theme.slice(1)}`}
        className={cn(
          'p-2 rounded-xl transition-all duration-200 cursor-pointer',
          'text-surface-400 hover:text-surface-100 hover:bg-surface-800',
          isOpen && 'bg-surface-800 text-surface-100',
          className
        )}
      >
        {currentIcon()}
      </button>

      {/* 3-Option Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-36 rounded-xl bg-surface-900 border border-surface-700 shadow-xl py-1 z-50 animate-fade-in-up">
          {options.map((opt) => {
            const isSelected = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setTheme(opt.value);
                  setIsOpen(false);
                }}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 text-xs font-medium transition-colors cursor-pointer text-left',
                  isSelected
                    ? 'bg-primary-500/10 text-primary-400 font-semibold'
                    : 'text-surface-300 hover:bg-surface-800 hover:text-surface-100'
                )}
              >
                <div className="flex items-center gap-2">
                  {opt.icon}
                  <span>{opt.label}</span>
                </div>
                {isSelected && <Check size={14} className="text-primary-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Application-wide constants
 */

export const APP_NAME = 'AMIE';
export const APP_TAGLINE = 'AI Mock Interview Ecosystem';

/** Sidebar navigation items */
export const NAV_ITEMS = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: 'LayoutDashboard',
  },
  {
    label: 'Resume Analysis',
    path: '/resume-analysis',
    icon: 'FileText',
  },
  {
    label: 'Interview',
    path: '/interview/setup',
    icon: 'Mic',
    children: [
      { label: 'Setup', path: '/interview/setup' },
      { label: 'Session', path: '/interview/session' },
      { label: 'Results', path: '/interview/result' },
    ],
  },
  {
    label: 'History',
    path: '/interviews/history',
    icon: 'History',
  },
  {
    label: 'Analytics',
    path: '/analytics',
    icon: 'BarChart3',
  },
  {
    label: 'Profile',
    path: '/profile',
    icon: 'User',
  },
];

/** Breakpoints matching Tailwind defaults */
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

/** Predefined roles for interview selection */
export const INTERVIEW_ROLES = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Scientist',
  'DevOps Engineer',
  'Mobile Developer',
  'Machine Learning Engineer',
  'Engineering Manager',
];

/** Interview difficulty levels */
export const DIFFICULTY_LEVELS = [
  { value: 'easy', label: 'Easy', color: 'success' },
  { value: 'medium', label: 'Medium', color: 'warning' },
  { value: 'hard', label: 'Hard', color: 'danger' },
];

/** Performance rating badges */
export const SCORE_RATINGS = {
  EXCELLENT: { min: 85, label: 'Excellent', variant: 'success' },
  GOOD: { min: 70, label: 'Good', variant: 'accent' },
  AVERAGE: { min: 50, label: 'Average', variant: 'warning' },
  POOR: { min: 0, label: 'Needs Improvement', variant: 'danger' },
};

import { cn } from '../../lib/utils';
import { Card } from '../ui';

/**
 * Clean, compact stat card displaying metric title, prominent value, and icon.
 * Stripped of unnecessary pseudo-trend indicators and resized for optimal dashboard density.
 *
 * @param {Object} props
 * @param {string} props.title
 * @param {string|number} props.value
 * @param {React.ReactNode} props.icon
 */
export default function StatCard({
  title,
  value,
  icon,
  className,
}) {
  return (
    <Card 
      variant="glass" 
      hoverable 
      className={cn('group p-4 sm:p-5 transition-all border border-surface-800/80 bg-surface-900/60', className)}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-xs text-surface-400 font-medium truncate uppercase tracking-wider text-[11px]">
            {title}
          </span>
          <span className="text-xl sm:text-2xl font-black text-surface-100 tracking-tight mt-0.5">
            {value}
          </span>
        </div>
        {icon && (
          <div className="p-2.5 rounded-xl bg-primary-500/10 text-primary-400 group-hover:bg-primary-500/20 border border-primary-500/20 transition-all shrink-0">
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}

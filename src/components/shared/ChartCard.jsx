import { Card } from '../ui';
import { cn } from '../../lib/utils';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  Filler
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  ChartTooltip,
  Legend,
  Filler
);

/**
 * ChartCard component for visualizing data using Chart.js.
 * Configured with modern theme-aware styling and smooth animations.
 */
export default function ChartCard({
  title,
  subtitle,
  type = 'line',
  data,
  options = {},
  className,
  headerAction,
}) {
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // Cleaner minimalist look
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(148, 163, 184, 0.2)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 10,
        boxPadding: 4,
        usePointStyle: true,
      }
    },
    scales: type !== 'doughnut' ? {
      x: {
        grid: {
          color: 'rgba(148, 163, 184, 0.08)',
          drawBorder: false,
        },
        ticks: {
          color: '#94a3b8',
          font: { size: 11, family: 'Inter, system-ui, sans-serif' },
        }
      },
      y: {
        min: 0,
        max: 100,
        grid: {
          color: 'rgba(148, 163, 184, 0.08)',
          drawBorder: false,
        },
        ticks: {
          color: '#94a3b8',
          stepSize: 20,
          font: { size: 11, family: 'Inter, system-ui, sans-serif' },
          callback: (val) => `${val}%`,
        }
      }
    } : undefined
  };

  const mergedOptions = { 
    ...defaultOptions, 
    ...options,
    scales: type !== 'doughnut' ? {
      x: { ...defaultOptions.scales?.x, ...options.scales?.x },
      y: { ...defaultOptions.scales?.y, ...options.scales?.y },
    } : undefined,
    plugins: {
      ...defaultOptions.plugins,
      ...options.plugins,
    }
  };

  const renderChart = () => {
    if (!data) return <div className="flex h-full items-center justify-center text-surface-400 text-xs">No data provided</div>;

    switch (type) {
      case 'bar':
        return <Bar data={data} options={mergedOptions} />;
      case 'doughnut':
        return <Doughnut data={data} options={mergedOptions} />;
      case 'line':
      default:
        return <Line data={data} options={mergedOptions} />;
    }
  };

  return (
    <Card className={cn("flex flex-col p-6", className)}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-surface-100">{title}</h3>
          {subtitle && <p className="text-xs text-surface-400 font-light mt-0.5">{subtitle}</p>}
        </div>
        {headerAction}
      </div>
      <div className="relative flex-1 w-full min-h-[240px]">
        {renderChart()}
      </div>
    </Card>
  );
}

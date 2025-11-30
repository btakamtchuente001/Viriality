import React from 'react';
import { ArrowUpRight, ArrowDownRight, HelpCircle } from 'lucide-react';

interface Props {
  title: string;
  value: string;
  subValue?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  tooltip?: string;
  color?: 'brand' | 'accent' | 'green' | 'orange';
}

const MetricCard: React.FC<Props> = ({ title, value, subValue, trend, trendValue, tooltip, color = 'brand' }) => {
  const colorStyles = {
    brand: 'bg-brand-500/10 border-brand-500/20 text-brand-500',
    accent: 'bg-accent-500/10 border-accent-500/20 text-accent-500',
    green: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500',
    orange: 'bg-orange-500/10 border-orange-500/20 text-orange-500',
  };

  return (
    <div className={`p-5 rounded-2xl border bg-slate-800/50 backdrop-blur-sm ${colorStyles[color].replace('text-', 'border-').split(' ')[1]} relative group overflow-hidden`}>
       <div className={`absolute top-0 right-0 p-3 opacity-10`}>
         <div className={`w-16 h-16 rounded-full blur-xl ${colorStyles[color].split(' ')[0].replace('/10', '/40')}`}></div>
       </div>

      <div className="flex justify-between items-start mb-2">
        <h3 className="text-slate-400 text-sm font-medium flex items-center gap-1">
          {title}
          {tooltip && (
            <div className="group/tip relative">
              <HelpCircle className="w-3 h-3 cursor-pointer" />
              <div className="absolute left-0 bottom-full mb-2 hidden group-hover/tip:block w-48 p-2 bg-slate-900 text-xs text-slate-300 rounded border border-slate-700 z-10">
                {tooltip}
              </div>
            </div>
          )}
        </h3>
        {trend && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-0.5 ${trend === 'up' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
            {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {trendValue}
          </span>
        )}
      </div>
      
      <div className="text-2xl font-bold text-white tracking-tight">{value}</div>
      {subValue && <div className="text-xs text-slate-500 mt-1">{subValue}</div>}
    </div>
  );
};

export default MetricCard;

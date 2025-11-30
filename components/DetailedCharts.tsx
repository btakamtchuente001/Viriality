
import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { CURRENCY_RATES, Currency } from '../types';

interface Props {
  data: any[]; 
  currency: Currency;
  currencySymbol: string;
}

type ChartType = 'VIEWS' | 'SUBS' | 'REVENUE' | 'ENGAGEMENT';

const DetailedCharts: React.FC<Props> = ({ data, currency, currencySymbol }) => {
  const [activeChart, setActiveChart] = useState<ChartType>('VIEWS');

  const currencyRate = CURRENCY_RATES[currency];

  const chartData = data.flatMap((month, i) => {
      // Simulate weekly data points
      return [
          { name: `W1 M${i+1}`, views: month.views * 0.22, subs: month.subscribers * 0.2, revenue: (month.views * 0.002) * currencyRate, engagement: 4.5 },
          { name: `W2 M${i+1}`, views: month.views * 0.28, subs: month.subscribers * 0.25, revenue: (month.views * 0.0025) * currencyRate, engagement: 5.2 },
          { name: `W3 M${i+1}`, views: month.views * 0.24, subs: month.subscribers * 0.22, revenue: (month.views * 0.0021) * currencyRate, engagement: 4.8 },
          { name: `W4 M${i+1}`, views: month.views * 0.26, subs: month.subscribers * 0.33, revenue: (month.views * 0.0024) * currencyRate, engagement: 5.5 },
      ];
  });

  // Helper to format numbers like 1.5K, 2M
  const formatYAxis = (val: number, isCurrency = false) => {
      if (val >= 1000000) return `${isCurrency ? currencySymbol : ''}${(val/1000000).toFixed(1)}M`;
      if (val >= 1000) return `${isCurrency ? currencySymbol : ''}${(val/1000).toFixed(0)}K`;
      return `${isCurrency ? currencySymbol : ''}${val}`;
  };

  const renderChart = () => {
    switch (activeChart) {
        case 'VIEWS':
            return (
                <AreaChart data={chartData}>
                    <defs>
                        <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="name" hide />
                    <YAxis stroke="#94a3b8" tickFormatter={(val) => formatYAxis(val)} />
                    <Tooltip 
                        contentStyle={{backgroundColor: '#1e293b', border: '1px solid #334155'}} 
                        formatter={(val: number) => [val.toLocaleString(), 'Views']}
                    />
                    {/* RED for Views */}
                    <Area type="monotone" dataKey="views" stroke="#ef4444" fill="url(#colorViews)" strokeWidth={2} />
                </AreaChart>
            );
        case 'SUBS':
            return (
                <AreaChart data={chartData}>
                     <defs>
                        <linearGradient id="colorSubs" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="name" hide />
                    <YAxis stroke="#94a3b8" tickFormatter={(val) => formatYAxis(val)} />
                    <Tooltip 
                         contentStyle={{backgroundColor: '#1e293b', border: '1px solid #334155'}} 
                         formatter={(val: number) => [val.toLocaleString(), 'Subscribers']}
                    />
                    {/* BLUE for Subs */}
                    <Area type="step" dataKey="subs" stroke="#3b82f6" fill="url(#colorSubs)" strokeWidth={2} />
                </AreaChart>
            );
        case 'REVENUE':
             return (
                <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="name" hide />
                    <YAxis stroke="#94a3b8" tickFormatter={(val) => formatYAxis(val, true)} />
                    <Tooltip 
                        contentStyle={{backgroundColor: '#1e293b', border: '1px solid #334155'}} 
                        formatter={(val: number) => [`${currencySymbol}${val.toFixed(2)}`, 'Revenue']}
                    />
                    {/* GREEN for Revenue */}
                    <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
            );
        case 'ENGAGEMENT':
            return (
                 <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="name" hide />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip contentStyle={{backgroundColor: '#1e293b', border: '1px solid #334155'}} />
                    {/* YELLOW for Engagement */}
                    <Area type="monotone" dataKey="engagement" stroke="#f59e0b" fill="none" strokeWidth={2} />
                </AreaChart>
            );
    }
  };

  return (
    <div className="bg-slate-800/30 rounded-2xl p-6 border border-slate-700/50">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h3 className="text-white font-semibold">Channel Performance History</h3>
        
        <div className="flex bg-slate-900/50 p-1 rounded-lg border border-slate-700">
            {[
                { type: 'VIEWS', label: 'Views', color: 'bg-red-500/20 text-red-500' },
                { type: 'SUBS', label: 'Subs', color: 'bg-blue-500/20 text-blue-500' },
                { type: 'REVENUE', label: 'Revenue', color: 'bg-emerald-500/20 text-emerald-500' },
                { type: 'ENGAGEMENT', label: 'Engage', color: 'bg-yellow-500/20 text-yellow-500' }
            ].map(btn => (
                <button
                    key={btn.type}
                    onClick={() => setActiveChart(btn.type as ChartType)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                        activeChart === btn.type 
                        ? `${btn.color} shadow` 
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                >
                    {btn.label}
                </button>
            ))}
        </div>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DetailedCharts;

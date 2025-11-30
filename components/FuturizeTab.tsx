
import React, { useMemo } from 'react';
import { ChannelProfile, FutureScenario, Currency } from '../types';
import { generateFutureScenario } from '../services/youtubeService';
import { Calendar, TrendingUp, DollarSign, Award, ArrowRight } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

interface Props {
  profile: ChannelProfile;
  currency: Currency;
  currencySymbol: string;
  currencyRate: number;
}

const FuturizeTab: React.FC<Props> = ({ profile, currency, currencySymbol, currencyRate }) => {
  const scenario: FutureScenario = useMemo(() => generateFutureScenario(profile.stats), [profile]);

  const chartData = [
      { name: 'Now', subs: profile.stats.subscribers, views: profile.stats.totalViews / 100 }, // Normalize views for chart
      { name: '+1 Mo', subs: scenario.month1.subs, views: scenario.month1.views / 100 },
      { name: '+2 Mo', subs: scenario.month2.subs, views: scenario.month2.views / 100 },
      { name: '+3 Mo', subs: scenario.month3.subs, views: scenario.month3.views / 100 },
  ];

  const formatNumber = (num: number) => new Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 1 }).format(num);
  const formatMoney = (num: number) => new Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 1 }).format(num * currencyRate);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start gap-6">
        <div>
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-accent-500" />
                Futurize: 3-Month Projection
            </h2>
            <p className="text-slate-400 max-w-xl">
                {scenario.predictionSummary}
            </p>
        </div>
        <div className="flex gap-2">
            {scenario.growthFactors.map((factor, i) => (
                <span key={i} className="bg-slate-800 text-slate-300 px-3 py-1 rounded-full text-xs font-semibold border border-slate-700">
                    {factor}
                </span>
            ))}
        </div>
      </div>

      {/* The Future Passport */}
      <div className="relative group perspective-1000">
         <div className="absolute -inset-1 bg-gradient-to-r from-accent-600 to-emerald-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
         <div className="relative bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden p-6 md:p-8 flex flex-col md:flex-row gap-8 items-center md:items-start transform transition-transform duration-500 hover:scale-[1.01]">
            
            {/* Fake Channel Header 3 Months From Now */}
            <div className="flex-1 w-full">
                <div className="flex items-center justify-between mb-4">
                     <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Projected Date: {new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                     </div>
                     <div className="bg-accent-600 text-white px-3 py-1 rounded text-xs font-bold shadow-lg shadow-accent-500/30">
                        FUTURE SNAPSHOT
                     </div>
                </div>

                <div className="flex items-center gap-4 mb-6">
                    <div className="w-20 h-20 rounded-full border-2 border-emerald-500 p-1">
                        <img src={profile.avatar} className="w-full h-full rounded-full object-cover" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-white">{profile.title}</h3>
                        <div className="text-slate-400 text-sm mt-1 flex items-center gap-2">
                            <span className="text-white font-bold">{formatNumber(scenario.month3.subs)} subscribers</span>
                            <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                            <span>{formatNumber(profile.stats.videoCount + (profile.stats.consistencyScore > 50 ? 12 : 4))} videos</span>
                        </div>
                        <p className="text-slate-500 text-xs mt-2 max-w-md line-clamp-1">{profile.description}</p>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-4 border-t border-slate-800 pt-6">
                    <div className="text-center md:text-left">
                        <div className="text-slate-500 text-xs uppercase font-bold">Total Views</div>
                        <div className="text-xl font-bold text-white">{formatNumber(profile.stats.totalViews + (scenario.month3.views * 3))}</div>
                        <div className="text-xs text-emerald-400">+{formatNumber(scenario.month3.views * 3)} new</div>
                    </div>
                    <div className="text-center md:text-left">
                         <div className="text-slate-500 text-xs uppercase font-bold">Est. Revenue (3mo)</div>
                         <div className="text-xl font-bold text-emerald-400">{currencySymbol}{formatMoney(scenario.month1.revenue + scenario.month2.revenue + scenario.month3.revenue)}</div>
                         <div className="text-xs text-slate-400">cumulative</div>
                    </div>
                     <div className="text-center md:text-left">
                         <div className="text-slate-500 text-xs uppercase font-bold">Status</div>
                         <div className="text-xl font-bold text-accent-400">Trending</div>
                         <div className="text-xs text-slate-400">High Velocity</div>
                    </div>
                </div>
            </div>

            {/* Visual Chart */}
             <div className="w-full md:w-1/3 h-[200px] bg-slate-950/50 rounded-xl border border-slate-800 p-2">
                 <div className="text-xs text-center text-slate-500 mb-2 font-mono">Subscriber Velocity Curve</div>
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorSubsFuture" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <Tooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '8px'}} itemStyle={{fontSize: '12px'}} labelStyle={{display: 'none'}} />
                        <Area type="monotone" dataKey="subs" stroke="#10b981" fill="url(#colorSubsFuture)" strokeWidth={3} />
                    </AreaChart>
                 </ResponsiveContainer>
             </div>
         </div>
      </div>

      {/* Monthly Breakdown Cards */}
      <div className="grid md:grid-cols-3 gap-6">
          {[scenario.month1, scenario.month2, scenario.month3].map((month, idx) => (
              <div key={idx} className="bg-slate-800/30 border border-slate-700/50 p-6 rounded-xl hover:bg-slate-800/50 transition-colors">
                  <div className="flex justify-between items-center mb-4">
                      <span className="text-slate-400 font-mono text-xs uppercase">Month {idx + 1}</span>
                      <ArrowRight className="w-4 h-4 text-slate-600" />
                  </div>
                  <div className="space-y-4">
                      <div>
                          <div className="text-xs text-slate-500">Subscribers</div>
                          <div className="text-lg font-bold text-white">{formatNumber(month.subs)}</div>
                      </div>
                       <div>
                          <div className="text-xs text-slate-500">Monthly Views</div>
                          <div className="text-lg font-bold text-slate-200">{formatNumber(month.views)}</div>
                      </div>
                       <div>
                          <div className="text-xs text-slate-500">Est. Earnings</div>
                          <div className="text-lg font-bold text-emerald-400">{currencySymbol}{formatMoney(month.revenue)}</div>
                      </div>
                  </div>
              </div>
          ))}
      </div>

      <div className="bg-accent-900/10 border border-accent-500/20 p-4 rounded-lg flex items-start gap-3">
          <Award className="w-5 h-5 text-accent-500 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-accent-200">
              <strong>Coach's Prediction:</strong> If you maintain your current upload streak, you are statistically likely to trigger an algorithmic "Suggested Video" wave in Month 2, which accounts for the accelerated growth curve shown above.
          </p>
      </div>

    </div>
  );
};

export default FuturizeTab;
